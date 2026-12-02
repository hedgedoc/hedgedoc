/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useMemo, useRef } from 'react'
import type { RevealOptions } from 'reveal.js'

import type { ScrollProps } from '../../../editor-page/synced-scroll/scroll-props'
import { RevealMarkdownExtension } from '../../../markdown-renderer/extensions/reveal/reveal-markdown-extension'
import { useMarkdownExtensions } from '../../../markdown-renderer/hooks/use-markdown-extensions'
import { REVEAL_STATUS, useReveal } from '../../../markdown-renderer/hooks/use-reveal'
import { MarkdownToReact } from '../../../markdown-renderer/markdown-to-react/markdown-to-react'
import { RendererType } from '../../window-post-message-communicator/rendering-message'
import type { CommonMarkdownRendererProps } from '../common-markdown-renderer-props'
import { LoadingSlide } from './loading-slide'
import { findSlideForLine } from './slide-line-mapping'

import styles from './slideshow.module.scss'

export interface SlideshowMarkdownRendererProps extends CommonMarkdownRendererProps, Pick<ScrollProps, 'scrollState'> {
  slideOptions?: RevealOptions
  printMode?: boolean
  onPrintModeConsumed?: () => void
}

type SlideshowMarkdownRendererContentProps = SlideshowMarkdownRendererProps & {
  printMode: boolean
}

/**
 * Renders the note as a reveal.js presentation.
 *
 * @param className Additional class names directly given to the div.
 * @param markdownContentLines The markdown lines.
 * @param baseUrl The base url of the renderer.
 * @param newLinesAreBreaks If newlines are rendered as breaks or not.
 */
export const SlideshowMarkdownRenderer: React.FC<SlideshowMarkdownRendererProps> = ({
  printMode = false,
  ...props
}) => <SlideshowMarkdownRendererContent key={printMode ? 'print' : 'preview'} printMode={printMode} {...props} />

const SlideshowMarkdownRendererContent: React.FC<SlideshowMarkdownRendererContentProps> = ({
  markdownContentLines,
  baseUrl,
  newLinesAreBreaks,
  scrollState,
  slideOptions,
  printMode,
  onPrintModeConsumed,
}) => {
  const markdownBodyRef = useRef<HTMLDivElement>(null)

  const extensions = useMarkdownExtensions(
    baseUrl,
    RendererType.SLIDESHOW,
    useMemo(() => [new RevealMarkdownExtension()], []),
  )

  const targetSlideState = useMemo(
    () => (scrollState ? findSlideForLine(markdownContentLines, scrollState.firstLineInView) : undefined),
    [markdownContentLines, scrollState],
  )
  const revealStatus = useReveal(markdownContentLines, slideOptions, targetSlideState, printMode, onPrintModeConsumed)

  const slideShowDOM = useMemo(
    () =>
      revealStatus === REVEAL_STATUS.INITIALISED || printMode ? (
        <MarkdownToReact
          markdownContentLines={markdownContentLines}
          markdownRenderExtensions={extensions}
          allowHtml={true}
          newlinesAreBreaks={newLinesAreBreaks}
        />
      ) : (
        <LoadingSlide />
      ),
    [extensions, markdownContentLines, newLinesAreBreaks, printMode, revealStatus],
  )

  return (
    <div className={styles.wrapper}>
      <div className={'reveal'}>
        <div ref={markdownBodyRef} className={`slides`}>
          {slideShowDOM}
        </div>
      </div>
    </div>
  )
}
