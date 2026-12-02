'use strict'

const bodyParser = require('body-parser')
const nanoid = require('nanoid')

const models = require('../../models')
const logger = require('../../logger')
const config = require('../../config')
const errors = require('../../errors')
const realtime = require('../../realtime')
const noteUtil = require('./util')
const rateLimit = require('../middleware/rateLimit')
const { checkViewPermission } = require('../../permissions')
const { urlencodedParser } = require('../utils')

const jsonParser = bodyParser.json({ limit: '8kb' })
const SHARE_DAYS = [1, 7, 30, 365]

function loadScrypt () {
  return import('scrypt-kdf').then(function (mod) {
    return mod.default || mod
  })
}

function isOwner (req, note) {
  return !!(req.isAuthenticated() && note.ownerId && req.user.id === note.ownerId)
}

function publishPath (note, token) {
  const id = note.alias || note.shortid
  let url = config.serverURL + '/s/' + id
  if (token) url += '?share=' + encodeURIComponent(token)
  return url
}

function activeShare (note) {
  if (!note.shareToken || !note.shareExpiresAt) return null
  if (new Date(note.shareExpiresAt).getTime() <= Date.now()) return null
  return note.shareToken
}

exports.routes = function (router) {
  router.get('/:noteId/access-settings', exports.getSettings)
  router.post('/:noteId/access-password', jsonParser, exports.setPassword)
  router.post('/:noteId/share-link', jsonParser, exports.createShare)
  router.delete('/:noteId/share-link', exports.clearShare)
  router.post('/:noteId/access', urlencodedParser, rateLimit.noteAccess, exports.unlock)
}

exports.getSettings = function (req, res) {
  noteUtil.loadNote(req, res, function (note) {
    if (!isOwner(req, note)) return res.status(403).json({ error: 'forbidden' })
    const token = activeShare(note)
    res.set('Cache-Control', 'no-store')
    res.json({
      hasPassword: !!note.accessPasswordHash,
      shareUrl: token ? publishPath(note, token) : null,
      shareExpiresAt: token ? note.shareExpiresAt : null
    })
  })
}

exports.setPassword = function (req, res) {
  noteUtil.loadNote(req, res, function (note) {
    if (!isOwner(req, note)) return res.status(403).json({ error: 'forbidden' })
    const password = req.body && typeof req.body.password === 'string' ? req.body.password : null
    if (password === null || password.length > 128) return res.status(400).json({ error: 'bad request' })
    const save = function (hash) {
      note.update({ accessPasswordHash: hash }).then(function () {
        realtime.noteAccessChanged(note.id, hash)
        res.json({ hasPassword: !!hash })
      }).catch(function (err) {
        logger.error(err)
        return errors.errorInternalError(res)
      })
    }
    if (password === '') return save(null)
    loadScrypt().then(function (Scrypt) {
      return Scrypt.kdf(password, { logN: 15 })
    }).then(function (keyBuf) {
      save(Buffer.from(keyBuf).toString('hex'))
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}

exports.createShare = function (req, res) {
  noteUtil.loadNote(req, res, function (note) {
    if (!isOwner(req, note)) return res.status(403).json({ error: 'forbidden' })
    const days = Number(req.body && req.body.days)
    if (!SHARE_DAYS.includes(days)) return res.status(400).json({ error: 'bad request' })
    const token = nanoid.nanoid(32)
    const shareExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    note.update({
      shareToken: token,
      shareExpiresAt
    }).then(function () {
      res.json({
        shareUrl: publishPath(note, token),
        shareExpiresAt
      })
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}

exports.clearShare = function (req, res) {
  noteUtil.loadNote(req, res, function (note) {
    if (!isOwner(req, note)) return res.status(403).json({ error: 'forbidden' })
    note.update({
      shareToken: null,
      shareExpiresAt: null
    }).then(function () {
      res.json({ shareUrl: null, shareExpiresAt: null })
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}

exports.unlock = function (req, res) {
  noteUtil.loadNote(req, res, function (note) {
    const loginUserId = req.isAuthenticated() ? req.user.id : null
    const fallback = config.serverURL + '/' + (note.alias || models.Note.encodeNoteId(note.id))
    const returnTo = safeReturnTo(req.body && req.body.returnTo, fallback)
    if (!note.accessPasswordHash) return res.redirect(returnTo)
    if (!checkViewPermission(loginUserId, note)) return errors.errorForbidden(res)
    if (isOwner(req, note)) return res.redirect(returnTo)
    const password = req.body && typeof req.body.password === 'string' ? req.body.password : ''
    if (!password || password.length > 128) return redirectError(res, returnTo)
    loadScrypt().then(function (Scrypt) {
      return Scrypt.verify(Buffer.from(note.accessPasswordHash, 'hex'), password)
    }).then(function (ok) {
      if (!ok) return redirectError(res, returnTo)
      if (!req.session.noteAccess) req.session.noteAccess = {}
      req.session.noteAccess[note.id] = note.accessPasswordHash
      req.session.save(function (err) {
        if (err) {
          logger.error(err)
          return errors.errorInternalError(res)
        }
        return res.redirect(returnTo)
      })
    }).catch(function (err) {
      logger.error(err)
      return redirectError(res, returnTo)
    })
  })
}

function redirectError (res, returnTo) {
  const join = returnTo.indexOf('?') === -1 ? '?' : '&'
  return res.redirect(returnTo + join + 'accessError=1')
}

function safeReturnTo (value, fallback) {
  if (typeof value !== 'string' || value.length > 2048) return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.includes('://')) return fallback
  return config.serverURL + value
}
