/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { NotePermissionsInterface } from '@hedgedoc/commons'
import { describe, it, expect } from '@jest/globals'

import { initialState } from '../initial-state'
import type { NoteDetails } from '../types'
import { buildStateFromServerPermissions } from './build-state-from-server-permissions'

describe('build state from server permissions', () => {
  it('creates a new state with the given permissions', () => {
    const state: NoteDetails = { ...initialState }
    const permissions: NotePermissionsInterface = {
      owner: 'test-owner',
      sharedToUsers: [
        {
          username: 'test-user',
          canEdit: true,
        },
      ],
      sharedToGroups: [
        {
          groupName: 'test-group',
          canEdit: false,
        },
      ],
      publiclyVisible: false,
    }
    expect(buildStateFromServerPermissions(state, permissions)).toStrictEqual({ ...state, permissions: permissions })
  })
})
