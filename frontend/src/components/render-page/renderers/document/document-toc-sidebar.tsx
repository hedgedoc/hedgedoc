/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { TocAst } from '@hedgedoc/markdown-it-plugins'
import React, { useState } from 'react'

import { TableOfContentsMarkdownExtension } from '../../../../extensions/essential-app-extensions/table-of-contents/table-of-contents-markdown-extension'
import { useExtensionEventEmitterHandler } from '../../../markdown-renderer/hooks/use-extension-event-emitter'
import { WidthBasedTableOfContents } from './width-based-table-of-contents'

import styles from './markdown-document.module.scss'

export interface DocumentTocSidebarProps {
  width: number
}

export const DocumentTocSidebar: React.FC<DocumentTocSidebarProps> = ({ width }) => {
  const [tocAst, setTocAst] = useState<TocAst>()
  useExtensionEventEmitterHandler(TableOfContentsMarkdownExtension.EVENT_NAME, setTocAst)

  return (
    <div className={styles.side}>
      {tocAst !== undefined && <WidthBasedTableOfContents tocAst={tocAst} width={width} />}
    </div>
  )
}
