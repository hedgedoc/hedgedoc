const { mergeConfig, defineConfig } = require('jest')
const rootConfig = require('../jest.config.cjs')

module.exports = mergeConfig(rootConfig, defineConfig({}))
