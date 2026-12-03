/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type {
  LoginUserInfoInterface,
  NoteGroupPermissionEntryInterface,
  NoteUserPermissionEntryInterface,
} from '@hedgedoc/commons'
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals'
import { render } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import React from 'react'

import { mockAppState } from '../../../../../test-utils/mock-app-state'
import { mockI18n } from '../../../../../test-utils/mock-i18n'
import { EditorAppBar } from './editor-app-bar'

jest.mock('../../../../../components/layout/app-bar/base-app-bar', () => ({
  __esModule: true,
  BaseAppBar: ({ children }: PropsWithChildren) => (
    <div>
      <span>first part</span>
      <div>{children}</div>
      <span>last part</span>
    </div>
  ),
}))
jest.mock('../../../../../hooks/common/use-application-state')

const mockedCommonAppState = {
  noteDetails: {
    title: 'Note Title Test',
    permissions: {
      owner: 'test',
      sharedToGroups: [
        {
          groupName: '_EVERYONE',
          canEdit: false,
        },
      ] as NoteGroupPermissionEntryInterface[],
      sharedToUsers: [] as NoteUserPermissionEntryInterface[],
      publiclyVisible: false,
    },
  },
  user: {
    username: 'test',
  } as LoginUserInfoInterface,
}

describe('app bar', () => {
  beforeAll(mockI18n)
  afterAll(() => {
    jest.restoreAllMocks()
  })

  it('contains note title when editor is synced', () => {
    mockAppState({
      ...mockedCommonAppState,
      realtimeStatus: {
        isSynced: true,
      },
    })
    const view = render(<EditorAppBar />)
    expect(view.container).toMatchSnapshot()
  })

  it('contains alert when editor is not synced', () => {
    mockAppState({
      ...mockedCommonAppState,
      realtimeStatus: {
        isSynced: false,
      },
    })
    const view = render(<EditorAppBar />)
    expect(view.container).toMatchSnapshot()
  })

  it('contains note title and read-only marker when having only read permissions', () => {
    mockAppState({
      ...mockedCommonAppState,
      realtimeStatus: {
        isSynced: true,
      },
      user: null,
    })
    const view = render(<EditorAppBar />)
    expect(view.container).toMatchSnapshot()
  })
})
