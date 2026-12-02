'use strict'

const bodyParser = require('body-parser')

const logger = require('../../logger')
const errors = require('../../errors')
const noteUtil = require('./util')
const { checkEditPermission } = require('../../permissions')

const jsonParser = bodyParser.json({ limit: '8kb' })

function normalizeFolderPath (value) {
  if (typeof value !== 'string') return null
  const path = value.replace(/\\/g, '/').trim().replace(/\/+/g, '/').replace(/^\/|\/$/g, '')
  if (!path) return ''
  if (path.length > 255) return null
  const parts = path.split('/')
  if (parts.length > 8) return null
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (!part || part === '.' || part === '..' || part.length > 40) return null
    for (let c = 0; c < part.length; c++) {
      const code = part.charCodeAt(c)
      if (code < 32) return null
    }
  }
  return path
}

exports.routes = function (router) {
  router.patch('/:noteId/folder', jsonParser, exports.setFolder)
}

exports.setFolder = function (req, res) {
  if (!req.isAuthenticated()) return res.status(403).json({ error: 'forbidden' })
  const folderPath = normalizeFolderPath(req.body && req.body.folderPath)
  if (folderPath === null) return res.status(400).json({ error: 'bad request' })
  noteUtil.loadNote(req, res, function (note) {
    if (!checkEditPermission(req.user.id, note)) return res.status(403).json({ error: 'forbidden' })
    note.update({ folderPath }).then(function () {
      res.json({ folderPath })
    }).catch(function (err) {
      logger.error(err)
      return errors.errorInternalError(res)
    })
  })
}
