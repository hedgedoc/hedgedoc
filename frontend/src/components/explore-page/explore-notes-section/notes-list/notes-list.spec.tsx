/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import type { NoteType, SortMode } from '@hedgedoc/commons'
import { mockI18n } from '../../../../test-utils/mock-i18n'
import { Mode } from '../../mode-selection/mode'
import { NotesList } from './notes-list'
import { getExplorePageEntries } from '../../../../api/explore'

jest.mock('../../../notifications/ui-notification-boundary', () => ({
  useUiNotifications: () => ({
    showErrorNotificationBuilder: () => jest.fn(),
    dismissNotification: jest.fn(),
    dispatchUiNotification: jest.fn(),
    pruneNotification: jest.fn()
  })
}))

jest.mock('../../../../api/explore', () => ({
  getExplorePageEntries: jest.fn()
}))

jest.mock('../../../../hooks/common/use-application-state', () => ({
  useApplicationState: (selector: (state: { pinnedNotes: Record<string, unknown> }) => unknown) =>
    selector({ pinnedNotes: {} })
}))

jest.mock('./note-entry', () => ({
  NoteListEntry: () => <div>note entry</div>
}))

jest.mock('../../../common/new-note-button/new-note-button', () => ({
  NewNoteButton: () => <button>new note button</button>
}))

jest.mock('react-infinite-scroll-component', () => ({
  __esModule: true,
  default: ({
    children,
    loader,
    endMessage,
    hasMore
  }: {
    children: React.ReactNode
    loader: React.ReactNode
    endMessage: React.ReactNode
    hasMore: boolean
  }) => (
    <>
      {children}
      {hasMore ? loader : endMessage}
    </>
  )
}))

const mockedGetExplorePageEntries = jest.mocked(getExplorePageEntries)

const renderNotesList = (props?: Partial<React.ComponentProps<typeof NotesList>>) => {
  return render(
    <NotesList mode={Mode.MY_NOTES} sort={'title_asc' as SortMode} searchFilter={null} typeFilter={null} {...props} />
  )
}

describe('NotesList empty states', () => {
  beforeAll(mockI18n)

  beforeEach(() => {
    mockedGetExplorePageEntries.mockResolvedValue([])
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it.each([
    [Mode.MY_NOTES, 'explore.empty.my'],
    [Mode.SHARED_WITH_ME, 'explore.empty.shared'],
    [Mode.PUBLIC, 'explore.empty.public'],
    [Mode.VISITED, 'explore.empty.visited']
  ])('shows the mode-specific empty state for %s', async (mode, translationKey) => {
    renderNotesList({ mode })

    expect(await screen.findByText(translationKey)).toBeInTheDocument()
  })

  it('shows the filtered empty state when search criteria are used', async () => {
    renderNotesList({ searchFilter: 'missing' })

    expect(await screen.findByText('explore.empty.filtered')).toBeInTheDocument()
    expect(screen.queryByText('explore.empty.my')).not.toBeInTheDocument()
  })

  it('shows no end message below a note list', async () => {
    mockedGetExplorePageEntries.mockResolvedValue([
      {
        primaryAlias: 'test-note',
        title: 'Test note',
        tags: [],
        type: 'document' as NoteType,
        lastChangedAt: '2026-01-01T00:00:00.000Z',
        lastVisitedAt: null,
        owner: null
      }
    ])
    renderNotesList()

    await waitFor(() => expect(screen.getByText('note entry')).toBeInTheDocument())
    expect(screen.queryByText('explore.empty.my')).not.toBeInTheDocument()
    expect(screen.queryByText('explore.empty.filtered')).not.toBeInTheDocument()
  })

  it('shows the create note action in the my-notes empty state', async () => {
    renderNotesList()

    expect(await screen.findByText('explore.empty.my')).toBeInTheDocument()
    expect(screen.getByText('new note button')).toBeInTheDocument()
  })
})
