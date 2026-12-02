/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { NotePermissionsInterface } from '@hedgedoc/commons'

import type { NoteDetails } from '../types'

/**
 * Builds the updated state from a given previous state and updated NotePermissions data.
 *
 * @param state The previous note details state.
 * @param serverPermissions The updated NotePermissions data.
 */
export const buildStateFromServerPermissions = (
  state: NoteDetails,
  serverPermissions: NotePermissionsInterface,
): NoteDetails => {
  return {
    ...state,
    permissions: serverPermissions,
  }
}
