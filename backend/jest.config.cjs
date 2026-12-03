const { mergeConfig, defineConfig } = require('jest')
const rootConfig = require('../jest.config.cjs')

module.exports = mergeConfig(rootConfig, defineConfig({
  moduleFileExtensions: [
    "json",
  ],
  rootDir: "src",
  transformIgnorePatterns: [
    "/node_modules/(?!domhandler|domelementtype)/",
  ],
  coverageDirectory: "../coverage",
  testEnvironment: "node",
  reporters: [
    "default",
    "github-actions"
  ]
}))
