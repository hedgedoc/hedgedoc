'use strict'

const logger = require('./logger')
const models = require('./models')
const errors = require('./errors')

const History = {
  historyGet,
  historyPost,
  historyDelete,
  updateHistory
}

function notePublicId (note) {
  return note.alias || models.Note.encodeNoteId(note.id)
}

function resolveNoteId (noteId) {
  return new Promise(function (resolve, reject) {
    let settled = false
    models.Note.parseNoteId(noteId, function (err, id) {
      if (settled) return
      settled = true
      if (err) return reject(err)
      resolve(id || null)
    })
  })
}

function toHistoryItem (row) {
  const note = row.note
  if (!note) return null
  let text = models.Note.decodeTitle(note.title)
  let tags = []
  if (note.content) {
    const info = models.Note.parseNoteInfo(note.content)
    if (info.title) text = info.title
    tags = info.tags || []
  }
  return {
    id: notePublicId(note),
    text,
    time: Number(row.viewedAt),
    tags,
    pinned: !!row.pinned,
    folderPath: note.folderPath || ''
  }
}

function listHistory (userId) {
  return models.History.findAll({
    where: {
      userId
    },
    include: [{
      model: models.Note,
      as: 'note',
      attributes: ['id', 'alias', 'title', 'content', 'folderPath']
    }],
    order: [['viewedAt', 'DESC']]
  }).then(function (rows) {
    const items = []
    rows.forEach(function (row) {
      const item = toHistoryItem(row)
      if (item) items.push(item)
    })
    return items
  })
}

function updateHistory (userId, noteId, time) {
  if (!userId || !noteId) return
  const viewedAt = time || Date.now()
  models.History.findOrCreate({
    where: {
      userId,
      noteId
    },
    defaults: {
      userId,
      noteId,
      viewedAt,
      pinned: false
    }
  }).then(function (result) {
    const row = result[0]
    const created = result[1]
    if (!created) return row.update({ viewedAt })
  }).catch(function (err) {
    logger.error('update history failed: ' + err)
  })
}

function replaceHistory (userId, items) {
  return Promise.all(items.map(function (item) {
    if (!item || !item.id) return null
    return resolveNoteId(String(item.id)).then(function (noteId) {
      if (!noteId) return null
      const viewedAt = typeof item.time === 'number' ? item.time : Date.now()
      return {
        userId,
        noteId,
        viewedAt,
        pinned: item.pinned === true || item.pinned === 'true'
      }
    })
  })).then(function (resolved) {
    const byNote = Object.create(null)
    resolved.forEach(function (row) {
      if (!row) return
      const prev = byNote[row.noteId]
      if (!prev || row.viewedAt >= prev.viewedAt) byNote[row.noteId] = row
    })
    const rows = Object.keys(byNote).map(function (key) {
      return byNote[key]
    })
    return models.sequelize.transaction(function (transaction) {
      return models.History.destroy({
        where: { userId },
        transaction
      }).then(function () {
        if (!rows.length) return null
        return models.History.bulkCreate(rows, { transaction })
      })
    })
  })
}

function historyGet (req, res) {
  if (!req.isAuthenticated()) return errors.errorForbidden(res)
  listHistory(req.user.id).then(function (history) {
    res.send({ history })
  }).catch(function (err) {
    logger.error(err)
    return errors.errorInternalError(res)
  })
}

function historyPost (req, res) {
  if (!req.isAuthenticated()) return errors.errorForbidden(res)
  const noteId = req.params.noteId
  if (!noteId) {
    if (typeof req.body.history === 'undefined') return errors.errorBadRequest(res)
    let history = null
    try {
      history = JSON.parse(req.body.history)
    } catch (err) {
      return errors.errorBadRequest(res)
    }
    if (!Array.isArray(history)) return errors.errorBadRequest(res)
    replaceHistory(req.user.id, history).then(function () {
      res.end()
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
    return
  }
  if (req.body.pinned !== 'true' && req.body.pinned !== 'false') return errors.errorBadRequest(res)
  resolveNoteId(noteId).then(function (id) {
    if (!id) return errors.errorNotFound(res)
    return models.History.findOne({
      where: {
        userId: req.user.id,
        noteId: id
      }
    }).then(function (row) {
      if (!row) return errors.errorNotFound(res)
      return row.update({ pinned: req.body.pinned === 'true' }).then(function () {
        res.end()
      })
    })
  }).catch(function (err) {
    logger.error(err)
    return errors.errorInternalError(res)
  })
}

function historyDelete (req, res) {
  if (!req.isAuthenticated()) return errors.errorForbidden(res)
  const token = req.query.token
  if (!token || token !== req.user.deleteToken) return errors.errorForbidden(res)
  const noteId = req.params.noteId
  if (!noteId) {
    models.History.destroy({
      where: { userId: req.user.id }
    }).then(function () {
      res.end()
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
    return
  }
  resolveNoteId(noteId).then(function (id) {
    if (!id) return errors.errorNotFound(res)
    return models.History.destroy({
      where: {
        userId: req.user.id,
        noteId: id
      }
    }).then(function () {
      res.end()
    })
  }).catch(function (err) {
    logger.error(err)
    return errors.errorInternalError(res)
  })
}

module.exports = History
