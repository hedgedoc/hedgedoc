/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { EventEmitter2 } from 'eventemitter2'
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { RevealOptions } from 'reveal.js'

import { useApplicationState } from '../../hooks/common/use-application-state'
import { setDarkModePreference } from '../../redux/dark-mode/methods'
import { setPrintMode } from '../../redux/print-mode/methods'
import { usePrintSelfKeyboardShortcut } from '../editor-page/hooks/use-print-keyboard-shortcut'
import { useRendererToEditorCommunicator } from '../editor-page/render-context/renderer-to-editor-communicator-context-provider'
import type { ScrollState } from '../editor-page/synced-scroll/scroll-props'
import { eventEmitterContext } from '../markdown-renderer/hooks/use-extension-event-emitter'
import { useOnHtmlExportRequest } from './hooks/use-on-html-export-request'
import { DocumentMarkdownRenderer } from './renderers/document/document-markdown-renderer'
import { SimpleMarkdownRenderer } from './renderers/simple/simple-markdown-renderer'
import { SlideshowMarkdownRenderer } from './renderers/slideshow/slideshow-markdown-renderer'
import { useRendererReceiveHandler } from './window-post-message-communicator/hooks/use-renderer-receive-handler'
import type { BaseConfiguration } from './window-post-message-communicator/rendering-message'
import { CommunicationMessageType, RendererType } from './window-post-message-communicator/rendering-message'
import { countWords } from './word-counter'

/** Wraps the markdown rendering in an iframe. */
export const RenderPageContent: React.FC = () => {
  const [wantedMarkdownContentLines, setWantedMarkdownContentLines] = useState<string[]>([])
  const deferredMarkdownContentLines = useDeferredValue(wantedMarkdownContentLines)

  const [scrollState, setScrollState] = useState<ScrollState>({ firstLineInView: 1, scrolledPercentage: 0 })
  const [baseConfiguration, setBaseConfiguration] = useState<BaseConfiguration | undefined>(undefined)
  const communicator = useRendererToEditorCommunicator()
  const sendScrolling = useRef<boolean>(false)
  const [newLinesAreBreaks, setNewLinesAreBreaks] = useState<boolean>(true)
  const [slideOptions, setSlideOptions] = useState<RevealOptions>()
  const printMode = useApplicationState((state) => state.printMode)

  const resetPrintMode = useCallback(() => setPrintMode(false), [])

  useRendererReceiveHandler(
    CommunicationMessageType.SET_SLIDE_OPTIONS,
    useCallback((values) => setSlideOptions(values.slideOptions), []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.DISABLE_RENDERER_SCROLL_SOURCE,
    useCallback(() => {
      sendScrolling.current = false
    }, []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.SET_BASE_CONFIGURATION,
    useCallback((values) => setBaseConfiguration(values.baseConfiguration), []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.SET_MARKDOWN_CONTENT,
    useCallback((values) => setWantedMarkdownContentLines(values.content), []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.SET_ADDITIONAL_CONFIGURATION,
    useCallback((values) => {
      setNewLinesAreBreaks(values.newLinesAreBreaks)
      setDarkModePreference(values.darkModePreference)
    }, []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.SET_SCROLL_STATE,
    useCallback((values) => setScrollState(values.scrollState), []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.GET_WORD_COUNT,
    useCallback(() => {
      const documentContainer = document.querySelector('[data-word-count-target]')
      communicator.sendMessageToOtherSide({
        type: CommunicationMessageType.ON_WORD_COUNT_CALCULATED,
        words: documentContainer ? countWords(documentContainer) : 0,
      })
    }, [communicator]),
  )

  useOnHtmlExportRequest(communicator)

  useRendererReceiveHandler(
    CommunicationMessageType.SET_PRINT_MODE,
    useCallback(({ printMode }) => {
      setPrintMode(printMode)
    }, []),
  )

  useRendererReceiveHandler(
    CommunicationMessageType.SCROLL_TO_ELEMENT,
    useCallback(
      // elementId corresponds to the id created by markdown-it-anchor for a heading
      ({ elementId }) => {
        const scrollToElement = (): boolean => {
          const targetElement = document.getElementById(elementId)
          const scrollElement = document.querySelector('[data-scroll-element]')
          if (!targetElement || !scrollElement) {
            return false
          }
          sendScrolling.current = true
          let top = targetElement.offsetTop
          if (targetElement.parentElement?.className === 'footnote-ref') {
            top = targetElement.parentElement.offsetTop
          }
          communicator.sendMessageToOtherSide({
            type: CommunicationMessageType.ENABLE_RENDERER_SCROLL_SOURCE,
          })
          scrollElement.scrollTo({ behavior: 'smooth', top: top })
          return true
        }

        // On initial page load on slower computers, the markdown might not have rendered yet.
        // Therefore, the mutation observer checks 5 seconds for changes to the DOM,
        // and executes the scrolling if possible.
        if (!scrollToElement()) {
          const observer = new MutationObserver(() => {
            if (scrollToElement()) {
              observer.disconnect()
            }
          })
          observer.observe(document.body, { childList: true, subtree: true })
          setTimeout(() => observer.disconnect(), 5000)
        }
      },
      [communicator],
    ),
  )

  usePrintSelfKeyboardShortcut()

  const onMakeScrollSource = useCallback(() => {
    sendScrolling.current = true
    communicator.sendMessageToOtherSide({
      type: CommunicationMessageType.ENABLE_RENDERER_SCROLL_SOURCE,
    })
  }, [communicator])

  const onScroll = useCallback(
    (scrollState: ScrollState) => {
      if (!sendScrolling.current) {
        return
      }
      communicator.sendMessageToOtherSide({
        type: CommunicationMessageType.SET_SCROLL_STATE,
        scrollState,
      })
    },
    [communicator],
  )

  const onHeightChange = useCallback(
    (height: number) => {
      communicator.sendMessageToOtherSide({
        type: CommunicationMessageType.ON_HEIGHT_CHANGE,
        height,
      })
    },
    [communicator],
  )

  const renderer = useMemo(() => {
    if (!baseConfiguration) {
      return (
        <span>
          This is the render endpoint. If you can read this text then please check your HedgeDoc configuration.
        </span>
      )
    }

    switch (baseConfiguration.rendererType) {
      case RendererType.DOCUMENT:
        return (
          <DocumentMarkdownRenderer
            markdownContentLines={deferredMarkdownContentLines}
            onMakeScrollSource={onMakeScrollSource}
            scrollState={scrollState}
            onScroll={onScroll}
            baseUrl={baseConfiguration.baseUrl}
            onHeightChange={onHeightChange}
            newLinesAreBreaks={newLinesAreBreaks}
          />
        )
      case RendererType.SLIDESHOW:
        return (
          <SlideshowMarkdownRenderer
            markdownContentLines={deferredMarkdownContentLines}
            baseUrl={baseConfiguration.baseUrl}
            newLinesAreBreaks={newLinesAreBreaks}
            scrollState={scrollState}
            slideOptions={slideOptions}
            printMode={printMode}
            onPrintModeConsumed={resetPrintMode}
          />
        )
      case RendererType.SIMPLE:
        return (
          <SimpleMarkdownRenderer
            markdownContentLines={deferredMarkdownContentLines}
            baseUrl={baseConfiguration.baseUrl}
            newLinesAreBreaks={newLinesAreBreaks}
            onHeightChange={onHeightChange}
          />
        )
      default:
        return null
    }
  }, [
    baseConfiguration,
    deferredMarkdownContentLines,
    newLinesAreBreaks,
    onHeightChange,
    onMakeScrollSource,
    onScroll,
    printMode,
    resetPrintMode,
    scrollState,
    slideOptions,
  ])

  const extensionEventEmitter = useMemo(() => new EventEmitter2({ wildcard: true }), [])

  useEffect(() => {
    extensionEventEmitter.onAny((event: string, values: unknown) => {
      communicator.sendMessageToOtherSide({
        type: CommunicationMessageType.EXTENSION_EVENT,
        eventName: event,
        payload: values,
      })
    })
  }, [communicator, extensionEventEmitter])

  return <eventEmitterContext.Provider value={extensionEventEmitter}>{renderer}</eventEmitterContext.Provider>
}
