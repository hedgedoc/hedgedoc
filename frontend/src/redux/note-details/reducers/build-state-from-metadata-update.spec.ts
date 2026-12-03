/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { NoteMetadataInterface } from '@hedgedoc/commons'
import { describe, it, expect } from '@jest/globals'

import { initialState } from '../initial-state'
import type { NoteDetails } from '../types'
import { buildStateFromMetadataUpdate } from './build-state-from-metadata-update'

describe('build state from server permissions', () => {
  it('creates a new state with the given permissions', () => {
    const state: NoteDetails = { ...initialState }
    const metadata: NoteMetadataInterface = {
      lastUpdatedBy: 'test',
      permissions: {
        owner: null,
        sharedToGroups: [],
        sharedToUsers: [],
        publiclyVisible: false,
      },
      editedBy: [],
      primaryAlias: 'test-id',
      tags: ['test'],
      description: 'test',
      aliases: [],
      title: 'test',
      version: 2,
      createdAt: '2022-09-18T18:51:00.000+02:00',
      updatedAt: '2022-09-18T18:52:00.000+02:00',
    }
    expect(buildStateFromMetadataUpdate(state, metadata)).toStrictEqual({
      ...state,
      lastUpdatedBy: 'test',
      permissions: {
        owner: null,
        sharedToGroups: [],
        sharedToUsers: [],
        publiclyVisible: false,
      },
      editedBy: [],
      primaryAlias: 'test-id',
      aliases: [],
      title: 'test',
      version: 2,
      createdAt: '2022-09-18T18:51:00.000+02:00',
      updatedAt: '2022-09-18T18:52:00.000+02:00',
    })
  })
})
