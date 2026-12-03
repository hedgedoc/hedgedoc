/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals'
import { render } from '@testing-library/react'
import React from 'react'

import { TestMarkdownRenderer } from '../../../components/markdown-renderer/test-utils/test-markdown-renderer'
import { mockI18n } from '../../../test-utils/mock-i18n'
import { EmojiMarkdownRendererExtension } from './emoji-markdown-renderer-extension'

describe('Emoji Markdown Extension', () => {
  beforeAll(async () => {
    await mockI18n()
  })

  afterAll(() => {
    jest.resetModules()
    jest.restoreAllMocks()
  })

  it('renders an emoji code', () => {
    const view = render(
      <TestMarkdownRenderer extensions={[new EmojiMarkdownRendererExtension()]} content={':smile:'} />,
    )
    expect(view.container).toMatchSnapshot()
  })

  it('renders a skin tone code', () => {
    const view = render(
      <TestMarkdownRenderer extensions={[new EmojiMarkdownRendererExtension()]} content={':skin-tone-3:'} />,
    )
    expect(view.container).toMatchSnapshot()
  })
})
