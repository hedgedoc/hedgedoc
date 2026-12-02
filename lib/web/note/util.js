const models = require('../../models')
const logger = require('../../logger')
const config = require('../../config')
const errors = require('../../errors')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { checkViewPermission } = require('../../permissions')

exports.loadNote = function (req, res, callback) {
  const id = req.params.noteId || req.params.shortid
  models.Note.parseNoteId(id, function (err, _id) {
    if (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    }
    models.Note.findOne({
      where: {
        id: _id
      }
    }).then(function (note) {
      if (!note) return errors.errorNotFound(res)
      return callback(note)
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}

exports.shareTokenValid = function (note, token) {
  if (!token || !note || !note.shareToken || !note.shareExpiresAt) return false
  if (new Date(note.shareExpiresAt).getTime() <= Date.now()) return false
  const left = Buffer.from(String(token))
  const right = Buffer.from(String(note.shareToken))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

function isOwner (req, note) {
  return !!(req.isAuthenticated() && note.ownerId && req.user.id === note.ownerId)
}

function passwordUnlocked (req, note) {
  return !!(req.session && req.session.noteAccess && req.session.noteAccess[note.id] === note.accessPasswordHash)
}

function notePublicId (note) {
  return note.alias || note.shortid
}

function publishUrl (note, share) {
  return config.serverURL + '/s/' + notePublicId(note) + '?share=' + encodeURIComponent(share)
}

exports.redirectKeepingShare = function (res, req, url) {
  const share = typeof req.query.share === 'string' ? req.query.share : ''
  return res.redirect(share ? url + '?share=' + encodeURIComponent(share) : url)
}

function renderPasswordPage (req, res, note) {
  const noteId = note.alias || models.Note.encodeNoteId(note.id)
  res.set('Cache-Control', 'no-store')
  return res.status(403).render('note-password.ejs', {
    title: 'Protected note',
    action: config.serverURL + '/' + encodeURIComponent(noteId) + '/access',
    returnTo: req.originalUrl.split('#')[0],
    failed: req.query.accessError === '1',
    opengraph: []
  })
}

exports.findNote = function (req, res, callback, include = null, createIfNotFound = false, access = {}) {
  const id = req.params.noteId || req.params.shortid
  models.Note.parseNoteId(id, function (err, _id) {
    if (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    }
    models.Note.findOne({
      where: {
        id: _id
      },
      include: include || null
    }).then(function (note) {
      if (!note && createIfNotFound) {
        if (config.disableNoteCreation) {
          return errors.errorNotFound(res)
        } else {
          return exports.newNote(req, res, '')
        }
      }
      if (!note && !createIfNotFound) {
        return errors.errorNotFound(res)
      }
      const loginUserId = req.isAuthenticated() ? req.user.id : null
      const share = typeof req.query.share === 'string' ? req.query.share : ''
      const shareOk = exports.shareTokenValid(note, share)
      const canView = checkViewPermission(loginUserId, note)
      if (!canView && !(access.allowShare && shareOk)) {
        if (shareOk) return res.redirect(publishUrl(note, share))
        return errors.errorForbidden(res)
      }
      if (note.accessPasswordHash && !isOwner(req, note) && !passwordUnlocked(req, note)) {
        return renderPasswordPage(req, res, note)
      }
      return callback(note)
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}

exports.newNote = async function (req, res, body) {
  let owner = null
  const noteId = req.params.noteId ? req.params.noteId : null
  if (req.isAuthenticated()) {
    owner = req.user.id
  } else if (!config.allowAnonymous) {
    return errors.errorForbidden(res)
  }
  let parsedNoteId = null
  if (noteId) {
    if (config.allowFreeURL && !config.forbiddenNoteIDs.includes(noteId) && (!config.requireFreeURLAuthentication || req.isAuthenticated())) {
      req.alias = noteId
    } else {
      return req.method === 'POST' ? errors.errorForbidden(res) : errors.errorNotFound(res)
    }

    try {
      parsedNoteId = await new Promise((resolve, reject) => {
        models.Note.parseNoteId(noteId, (err, id) => {
          if (err) {
            reject(err)
          } else {
            resolve(id)
          }
        })
      })

      if (parsedNoteId) {
        const note = await models.Note.findByPk(parsedNoteId)
        if (note) {
          return errors.errorConflict(res)
        }
      }
    } catch (error) {
      logger.error(error)
      return errors.errorInternalError(res)
    }
  }
  models.Note.create({
    ...(parsedNoteId ? { id: parsedNoteId } : {}),
    ownerId: owner,
    alias: req.alias ? req.alias : null,
    content: body,
    title: models.Note.parseNoteTitle(body)
  }).then(function (note) {
    return res.redirect(config.serverURL + '/' + (note.alias ? note.alias : models.Note.encodeNoteId(note.id)))
  }).catch(function (err) {
    logger.error('Note could not be created: ' + err)
    return errors.errorInternalError(res)
  })
}

exports.getPublishData = function (req, res, note, callback) {
  const body = note.content
  const extracted = models.Note.extractMeta(body)
  let markdown = extracted.markdown
  const meta = models.Note.parseMeta(extracted.meta)
  // extractMeta() will remove the meta part from markdown,
  // so we need to re-add the `breaks` option for proper rendering
  if (typeof extracted.meta.breaks === 'boolean') {
    markdown = '---\nbreaks: ' + extracted.meta.breaks + '\n---\n' + markdown
  }
  const createtime = note.createdAt
  const updatetime = note.lastchangeAt
  let title = models.Note.decodeTitle(note.title)
  title = models.Note.generateWebTitle(meta.title || title)
  const ogdata = models.Note.parseOpengraph(meta, title)
  const data = {
    title,
    description: meta.description || (markdown ? models.Note.generateDescription(markdown) : null),
    lang: meta.lang || null,
    viewcount: note.viewcount,
    createtime,
    updatetime,
    body: markdown,
    theme: meta.slideOptions && isRevealTheme(meta.slideOptions.theme),
    meta: JSON.stringify(extracted.meta),
    owner: note.owner ? note.owner.id : null,
    ownerprofile: note.owner ? models.User.getProfile(note.owner) : null,
    lastchangeuser: note.lastchangeuser ? note.lastchangeuser.id : null,
    lastchangeuserprofile: note.lastchangeuser ? models.User.getProfile(note.lastchangeuser) : null,
    robots: meta.robots || false, // default allow robots
    GA: meta.GA,
    disqus: meta.disqus,
    cspNonce: res.locals.nonce,
    dnt: req.headers.dnt,
    opengraph: ogdata
  }
  callback(data)
}

function isRevealTheme (theme) {
  if (fs.existsSync(path.join(__dirname, '..', '..', '..', 'public', 'build', 'reveal.js', 'css', 'theme', theme + '.css'))) {
    return theme
  }
  return undefined
}
