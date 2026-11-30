/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import React from 'react'
import { render, screen } from '@testing-library/react'
import { userCanEdit } from '@hedgedoc/commons'
import { FullscreenButton } from './fullscreen-button'

let mockState: {
  noteDetails: {
    frontmatter: { type: string }
    permissions: {
      owner: string | null
      publiclyVisible: boolean
      sharedToGroups: []
      sharedToUsers: []
    }
  }
  user: { username: string } | null
}

jest.mock('@hedgedoc/commons', () => ({
  NoteType: {
    DOCUMENT: 'document',
    SLIDE: 'slide'
  },
  userCanEdit: jest.fn()
}))

jest.mock('../../../hooks/common/use-application-state', () => ({
  useApplicationState: (selector: (state: typeof mockState) => unknown) => selector(mockState)
}))

jest.mock('../../../hooks/common/use-note-links', () => ({
  useNoteLinks: () => ({
    n: 'https://example.org/n/test-note',
    p: 'https://example.org/p/test-note',
    s: 'https://example.org/s/test-note'
  })
}))

jest.mock(
  '../../editor-page/sidebar/specific-sidebar-entries/share-note-sidebar-entry/share-modal/note-url-field',
  () => ({
    LinkType: {
      EDITOR: 'n',
      SLIDESHOW: 'p',
      DOCUMENT: 's'
    }
  })
)

const mockedUserCanEdit = jest.mocked(userCanEdit)

describe('FullscreenButton', () => {
  beforeEach(() => {
    mockState = {
      noteDetails: {
        frontmatter: { type: 'document' },
        permissions: {
          owner: null,
          publiclyVisible: true,
          sharedToGroups: [],
          sharedToUsers: []
        }
      },
      user: { username: 'reader' }
    }
    mockedUserCanEdit.mockReset()
  })

  it('hides the editor link when the user cannot edit', () => {
    mockedUserCanEdit.mockReturnValue(false)

    const view = render(<FullscreenButton linkToEditor={true} />)

    expect(mockedUserCanEdit).toHaveBeenCalledWith(mockState.noteDetails.permissions, 'reader')
    expect(view.container).toBeEmptyDOMElement()
  })

  it('shows the editor link when the user can edit', () => {
    mockedUserCanEdit.mockReturnValue(true)

    render(<FullscreenButton linkToEditor={true} />)

    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.org/n/test-note')
  })

  it('does not use edit permissions for the read-only fullscreen link', () => {
    mockedUserCanEdit.mockReturnValue(false)

    render(<FullscreenButton linkToEditor={false} />)

    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.org/s/test-note')
  })
})
