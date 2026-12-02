/*
 * SPDX-FileCopyrightText: 2022 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { Extension, SelectionRange } from '@codemirror/state'
import type { ViewUpdate } from '@codemirror/view'
import { EditorView } from '@codemirror/view'
import { useMemo, useRef } from 'react'

import { updateCursorPositions } from '../../../../redux/note-details/methods'

/**
 * Provides a callback for codemirror that handles cursor changes.
 *
 * @returns The generated callback
 */
export const useCursorActivityCallback = (): Extension => {
  const lastMainSelection = useRef<SelectionRange>()

  // This builds a CodeMirror extension which should not be rebuilt on rerenders.
  // oxlint-disable react/refs, react/preserve-manual-memoization
  return useMemo(
    () =>
      EditorView.updateListener.of((viewUpdate: ViewUpdate): void => {
        const firstSelection = viewUpdate.state.selection.main
        if (lastMainSelection.current === firstSelection) {
          return
        }
        lastMainSelection.current = firstSelection
        updateCursorPositions({
          from: firstSelection.from,
          to: firstSelection.to === firstSelection.from ? undefined : firstSelection.to,
        })
      }),
    [],
  )
  // oxlint-enable react/refs, react/preserve-manual-memoization
}
