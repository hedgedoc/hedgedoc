/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, it, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import React from 'react'

import { TestMarkdownRenderer } from '../../../components/markdown-renderer/test-utils/test-markdown-renderer'
import { BlockquoteExtraTagMarkdownExtension } from './blockquote-extra-tag-markdown-extension'

describe('blockquote extra tag', () => {
  it.each([
    '[color=white]',
    '[color=#dfe]',
    '[color=notarealcolor]',
    '[color=#abcdef]',
    '[color=]',
    '[name=giowehg]',
    '[name=]',
    '[time=tomorrow]',
    '[time=]',
    '[key]',
    '[key=]',
    '[=value]',
    '> [color=#f00] text',
  ])(`renders the tag "%s" correctly`, async (content) => {
    const view = render(
      <TestMarkdownRenderer
        extensions={[new BlockquoteExtraTagMarkdownExtension()]}
        content={'blockquote\n\n' + content}
      />,
    )
    await screen.findByText('blockquote')
    expect(view.container).toMatchSnapshot()
  })
})
