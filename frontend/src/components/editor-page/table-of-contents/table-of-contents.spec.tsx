/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { TocAst } from '@hedgedoc/markdown-it-plugins'
import { describe, it, expect, beforeAll } from '@jest/globals'
import { render } from '@testing-library/react'

import * as UseSingleStringUrlParameterMock from '../../../hooks/common/use-single-string-url-parameter'
import { mockI18n } from '../../../test-utils/mock-i18n'
import { BaseUrlContextProvider } from '../../common/base-url/base-url-context-provider'
import { RendererToEditorCommunicatorContextProvider } from '../render-context/renderer-to-editor-communicator-context-provider'
import { TableOfContents } from './table-of-contents'

jest.mock('../../../hooks/common/use-single-string-url-parameter')

describe('Table of contents', () => {
  beforeAll(async () => {
    await mockI18n()
    jest.spyOn(UseSingleStringUrlParameterMock, 'useSingleStringUrlParameter').mockReturnValue('test-uuid')
  })

  const baseUrls = {
    editor: 'http://example.com',
    renderer: 'http://example.com',
    internalApiUrl: 'http://example.com',
  }

  const level4Ast: TocAst = {
    name: 'Level 4',
    level: 4,
    children: [],
  }
  const level3Ast: TocAst = {
    name: 'Level 3',
    level: 3,
    children: [level4Ast],
  }
  const level2Ast: TocAst = {
    name: 'Level 2',
    level: 2,
    children: [level3Ast],
  }
  const level1Ast: TocAst = {
    name: 'Level 1',
    level: 1,
    children: [level2Ast],
  }
  const level0Ast: TocAst = {
    name: '',
    level: 0,
    children: [level1Ast],
  }

  it('renders correctly', () => {
    const view = render(
      <BaseUrlContextProvider baseUrls={baseUrls}>
        <RendererToEditorCommunicatorContextProvider>
          <TableOfContents ast={level0Ast} className={'customClassName'} baseUrl={'https://example.org'} />
        </RendererToEditorCommunicatorContextProvider>
      </BaseUrlContextProvider>,
    )
    expect(view.container).toMatchSnapshot()
  })

  it('renders only in requested max depth', () => {
    const view = render(
      <BaseUrlContextProvider baseUrls={baseUrls}>
        <RendererToEditorCommunicatorContextProvider>
          <TableOfContents ast={level0Ast} maxDepth={2} className={'customClassName'} baseUrl={'https://example.org'} />
        </RendererToEditorCommunicatorContextProvider>
      </BaseUrlContextProvider>,
    )
    expect(view.container).toMatchSnapshot()
  })
})
