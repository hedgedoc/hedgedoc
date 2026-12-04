/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { NoteType } from '@hedgedoc/commons'
import React, { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useApplicationState } from '../../hooks/common/use-application-state'
import { CommunicatorImageLightbox } from '../markdown-renderer/extensions/image/communicator-image-lightbox'
import { ExtensionEventEmitterProvider } from '../markdown-renderer/hooks/use-extension-event-emitter'
import { ChangeEditorContentContextProvider } from './change-content-context/codemirror-reference-context'
import { EditorBar } from './editor-bar/editor-bar'
import { EditorPane } from './editor-pane/editor-pane'
import { useComponentsFromAppExtensions } from './editor-pane/hooks/use-components-from-app-extensions'
import { ToolBar } from './editor-pane/tool-bar/tool-bar'
import { useNoteAndAppTitle } from './head-meta-properties/use-note-and-app-title'
import { usePrintIframeKeyboardShortcut } from './hooks/use-print-keyboard-shortcut'
import { useScrollState } from './hooks/use-scroll-state'

import './print.scss'
import { useSetScrollSource } from './hooks/use-set-scroll-source'
import { PrintWarning } from './print-warning/print-warning'
import { RendererPane } from './renderer-pane/renderer-pane'
import { Sidebar } from './sidebar/sidebar'
import { Splitter } from './splitter/splitter'
import { buildCursorLineScrollState } from './synced-scroll/cursor-line-scroll-state'

export enum ScrollSource {
  EDITOR = 'editor',
  RENDERER = 'renderer',
}

/** This is the content of the actual editor page. */
export const EditorPageContent: React.FC = () => {
  useTranslation()
  usePrintIframeKeyboardShortcut()

  const scrollSource = useRef<ScrollSource>(ScrollSource.EDITOR)
  const [editorScrollState, onMarkdownRendererScroll] = useScrollState(scrollSource, ScrollSource.EDITOR)
  const [rendererScrollState, onEditorScroll] = useScrollState(scrollSource, ScrollSource.RENDERER)
  const setRendererToScrollSource = useSetScrollSource(scrollSource, ScrollSource.RENDERER)
  const setEditorToScrollSource = useSetScrollSource(scrollSource, ScrollSource.EDITOR)
  const syncScrollEnabled = useApplicationState((state) => state.editorConfig.syncScroll)
  const noteType = useApplicationState((state) => state.noteDetails?.frontmatter.type)
  const cursorPosition = useApplicationState((state) => state.noteDetails?.selection.from)
  const lineStartIndexes = useApplicationState((state) => state.noteDetails?.markdownContent.lineStartIndexes ?? [])
  const cursorScrollState = useMemo(
    () => buildCursorLineScrollState(lineStartIndexes, cursorPosition),
    [cursorPosition, lineStartIndexes],
  )
  const rendererPaneScrollState = useMemo(() => {
    if (noteType !== NoteType.SLIDE) {
      return rendererScrollState
    }
    return syncScrollEnabled ? cursorScrollState : null
  }, [cursorScrollState, noteType, rendererScrollState, syncScrollEnabled])

  const leftPane = useMemo(
    () => (
      <EditorPane
        scrollState={editorScrollState}
        onScroll={onEditorScroll}
        onMakeScrollSource={setEditorToScrollSource}
      />
    ),
    [onEditorScroll, editorScrollState, setEditorToScrollSource],
  )

  const rightPane = useMemo(
    () => (
      <RendererPane
        frameClasses={'h-100 w-100'}
        onMakeScrollSource={setRendererToScrollSource}
        onScroll={onMarkdownRendererScroll}
        scrollState={rendererPaneScrollState}
      />
    ),
    [onMarkdownRendererScroll, rendererPaneScrollState, setRendererToScrollSource],
  )

  const editorExtensionComponents = useComponentsFromAppExtensions()
  useNoteAndAppTitle()

  return (
    <ChangeEditorContentContextProvider>
      <ExtensionEventEmitterProvider>
        {editorExtensionComponents}
        <CommunicatorImageLightbox />
        <PrintWarning />
        <div className={'flex-fill d-flex h-100 w-100 overflow-hidden flex-row'}>
          <div className={'flex-fill d-flex flex-column overflow-hidden'}>
            <EditorBar left={<ToolBar />} />
            <Splitter
              left={leftPane}
              right={rightPane}
              additionalContainerClassName={'overflow-hidden position-relative'}
            />
          </div>
          <Sidebar />
        </div>
      </ExtensionEventEmitterProvider>
    </ChangeEditorContentContextProvider>
  )
}
