/*
 * SPDX-FileCopyrightText: 2024 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from '@jest/globals'
import { convertInlineStyleToMap } from './convertInlineStyleToMap.js'

describe('convertInlineStyleToMap', () => {
  it('should split on normal ;', () => {
    const styleObject = convertInlineStyleToMap('display: flex;flex-flow: row;')
    expect(Object.keys(styleObject)).toHaveLength(2)
    expect(styleObject.display).toEqual('flex')
    expect(styleObject.flexFlow).toEqual('row')
  })
  it('should not split on a ; in string', () => {
    const styleObject = convertInlineStyleToMap(
      "background-image: url('data:image/svg+xml;base64,...');",
    )
    expect(Object.keys(styleObject)).toHaveLength(1)
    expect(styleObject.backgroundImage).toEqual("url('data:image/svg+xml;base64,...')")
  })
  it('should not split on a ; in an unquoted url', () => {
    const styleObject = convertInlineStyleToMap(
      'background-image: url(data:image/png;base64,iVBORw0KGgo=); color: red',
    )
    expect(Object.keys(styleObject)).toHaveLength(2)
    expect(styleObject.backgroundImage).toEqual('url(data:image/png;base64,iVBORw0KGgo=)')
    expect(styleObject.color).toEqual('red')
  })
  it('should not split inside nested parentheses', () => {
    const styleObject = convertInlineStyleToMap(
      'background-image: image-set(url(data:image/png;base64,x) 1x); color: red',
    )
    expect(Object.keys(styleObject)).toHaveLength(2)
    expect(styleObject.backgroundImage).toEqual('image-set(url(data:image/png;base64,x) 1x)')
    expect(styleObject.color).toEqual('red')
  })
  it('should not split on an escaped ;', () => {
    const styleObject = convertInlineStyleToMap('content: \\;;')
    expect(Object.keys(styleObject)).toHaveLength(1)
    expect(styleObject.content).toEqual('\\;')
  })
  it('should respect css custom properties', () => {
    const styleObject = convertInlineStyleToMap('--test: okay;')
    expect(Object.keys(styleObject)).toHaveLength(1)
    expect(styleObject['--test']).toEqual('okay')
  })
  it('should transform -ms css properties', () => {
    const styleObject = convertInlineStyleToMap('-ms-overflow-style: ms-autohiding-scrollbar')
    expect(Object.keys(styleObject)).toHaveLength(1)
    expect(styleObject['msOverflowStyle']).toEqual('ms-autohiding-scrollbar')
  })
})
