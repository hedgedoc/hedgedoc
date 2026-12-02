'use strict'

const session = require('express-session')
const SequelizeStore = require('connect-session-sequelize')(session.Store)
const models = require('./models')

const sessionStore = new SequelizeStore({
  db: models.sequelize
})

module.exports = sessionStore
