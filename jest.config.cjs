/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

const { defineConfig } = require('jest')

module.exports = defineConfig({
  testRegex : "\\.(test|spec)\\.(ts|js)$",
  testPathIgnorePatterns : [
    "/dist/",
  ],
  moduleFileExtensions : [
    "ts",
    "js",
  ],
  extensionsToTreatAsEsm : [
    ".ts",
  ],
  moduleNameMapper : {
    "^(\\.{1,2}/.*)\\.js$" : "$1",
  },
  transformIgnorePatterns: [
    "<rootDir>/node_modules/",
  ],
  transform : {
    "^.+\\.[jt]sx?$" : [
      "ts-jest",
      {
        tsconfig : "tsconfig.test.json",
        useESM : true,
        diagnostics: {
          ignoreCodes: [151002],
        },
      },
    ],
  },
})
