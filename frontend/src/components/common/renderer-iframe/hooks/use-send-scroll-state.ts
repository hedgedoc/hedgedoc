/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import equal from 'fast-deep-equal'
import { useMemo, useRef } from 'react'

import type { ScrollState } from '../../../editor-page/synced-scroll/scroll-props'
import { useSendToRenderer } from '../../../render-page/window-post-message-communicator/hooks/use-send-to-renderer'
import { CommunicationMessageType } from '../../../render-page/window-post-message-communicator/rendering-message'

/**
 * Sends the given {@link ScrollState scroll state} to the renderer if the content changed.
 *
 * @param scrollState The scroll state to send.
 * @param rendererReady Defines if the target renderer is ready.
 */
export const useSendScrollState = (scrollState: ScrollState | null, rendererReady: boolean): void => {
  const oldScrollState = useRef<ScrollState | undefined>(undefined)

  // We want memoization inside a hook here to avoid duplicate messages.
  // oxlint-disable react/refs
  useSendToRenderer(
    useMemo(() => {
      if (!scrollState || equal(scrollState, oldScrollState.current)) {
        return null
      }
      oldScrollState.current = scrollState
      return { type: CommunicationMessageType.SET_SCROLL_STATE, scrollState }
    }, [scrollState]),
    rendererReady,
  )
  // oxlint-enable react/refs
}
