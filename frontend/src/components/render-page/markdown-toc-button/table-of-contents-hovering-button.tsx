/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { TocAst } from '@hedgedoc/markdown-it-plugins'
import React from 'react'
import { Dropdown } from 'react-bootstrap'
import { ListOl as IconListOl } from 'react-bootstrap-icons'

import { UiIcon } from '../../common/icons/ui-icon'
import { TableOfContents } from '../../editor-page/table-of-contents/table-of-contents'

import styles from './markdown-toc-button.module.scss'

export interface MarkdownTocButtonProps {
  tocAst: TocAst
  baseUrl: string
}

/**
 * Renders a button that is hovering over the parent and shows a {@link TableOfContents table of contents list} as
 * overlay if clicked.
 *
 * @param tocAst The {@link TocAst AST} that should be rendered.
 * @param baseUrl The base url that will be used to generate the links.
 */
export const TableOfContentsHoveringButton: React.FC<MarkdownTocButtonProps> = ({ tocAst, baseUrl }) => {
  return (
    <div className={styles['markdown-toc-sidebar-button']}>
      <Dropdown drop={'up'}>
        <Dropdown.Toggle variant={'secondary'} className={'no-arrow'}>
          <UiIcon icon={IconListOl} />
        </Dropdown.Toggle>
        <Dropdown.Menu>
          <div className={'p-2'}>
            <TableOfContents ast={tocAst} baseUrl={baseUrl} />
          </div>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  )
}
