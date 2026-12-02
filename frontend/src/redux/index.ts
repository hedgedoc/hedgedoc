/*
 * SPDX-FileCopyrightText: 2021 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { configureStore } from '@reduxjs/toolkit'

import { isDevMode } from '../utils/test-modes'
import { csrfTokenReducer } from './csrf-token/slice'
import { darkModeReducer } from './dark-mode/slice'
import { editorConfigReducer } from './editor-config/slice'
import { noteDetailsReducer } from './note-details/slice'
import { pinnedNotesReducer } from './pinned-notes/slice'
import { printModeReducer } from './print-mode/slice'
import { realtimeStatusReducer } from './realtime/slice'
import { rendererStatusReducer } from './renderer-status/slice'
import { userReducer } from './user/slice'

export const store = configureStore({
  reducer: {
    darkMode: darkModeReducer,
    editorConfig: editorConfigReducer,
    user: userReducer,
    rendererStatus: rendererStatusReducer,
    realtimeStatus: realtimeStatusReducer,
    noteDetails: noteDetailsReducer,
    printMode: printModeReducer,
    pinnedNotes: pinnedNotesReducer,
    csrfToken: csrfTokenReducer,
  },
  devTools: isDevMode,
})

export type ApplicationState = ReturnType<typeof store.getState>

export const getGlobalState = (): ApplicationState => store.getState()
