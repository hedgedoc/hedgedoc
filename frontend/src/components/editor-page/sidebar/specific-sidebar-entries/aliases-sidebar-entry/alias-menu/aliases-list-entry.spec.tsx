/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { act, render, screen } from '@testing-library/react'
import React from 'react'

import * as AliasModule from '../../../../../../api/alias'
import * as NoteDetailsReduxModule from '../../../../../../redux/note-details/methods'
import { mockI18n } from '../../../../../../test-utils/mock-i18n'
import { mockNotePermissions } from '../../../../../../test-utils/mock-note-permissions'
import { mockUiNotifications } from '../../../../../../test-utils/mock-ui-notifications'
import { AliasesListEntry } from './aliases-list-entry'

jest.mock('../../../../../../api/alias')
jest.mock('../../../../../../redux/note-details/methods')
jest.mock('../../../../../notifications/ui-notification-boundary')
jest.mock('../../../../../../hooks/common/use-application-state')

describe('AliasesListEntry', () => {
  beforeEach(async () => {
    await mockI18n()
    mockUiNotifications()
    jest.spyOn(AliasModule, 'deleteAlias').mockImplementation(() => Promise.resolve())
    jest.spyOn(AliasModule, 'markAliasAsPrimary').mockImplementation(() => Promise.resolve())
    jest.spyOn(NoteDetailsReduxModule, 'updateMetadata').mockImplementation(() => Promise.resolve())
  })

  afterEach(() => {
    jest.resetAllMocks()
    jest.resetModules()
  })

  it('allows primary alias not to be deleted', async () => {
    mockNotePermissions('test', 'test', undefined, {
      noteDetails: { primaryAlias: 'mock-alias-primary' },
    })
    const view = render(<AliasesListEntry alias={'mock-alias-primary'} />)
    expect(view.container).toMatchSnapshot()
    const button = await screen.findByTitle('editor.aliases.removeAlias')
    expect(button).toBeDisabled()
    await act<void>(() => {
      button.click()
    })
    expect(AliasModule.deleteAlias).not.toHaveBeenCalledWith('mock-alias-primary')
  })

  it('renders an AliasesListEntry that is primary', () => {
    mockNotePermissions('test', 'test', undefined, {
      noteDetails: { primaryAlias: 'test-primary' },
    })
    const view = render(<AliasesListEntry alias={'test-primary'} />)
    expect(view.container).toMatchSnapshot()
  })

  it('removes alias if non-primary', async () => {
    mockNotePermissions('test', 'test', undefined, {
      noteDetails: { primaryAlias: 'mock-alias-primary' },
    })
    const view = render(<AliasesListEntry alias={'mock-alias-other'} />)
    expect(view.container).toMatchSnapshot()
    const buttonRemove = await screen.findByTitle('editor.aliases.removeAlias')
    await act<void>(() => {
      buttonRemove.click()
    })
    expect(AliasModule.deleteAlias).toHaveBeenCalledWith('mock-alias-other')
    expect(NoteDetailsReduxModule.updateMetadata).toHaveBeenCalled()
  })

  it('marks alias as primary if non-primary', async () => {
    mockNotePermissions('test', 'test', undefined, {
      noteDetails: { primaryAlias: 'mock-alias-primary' },
    })
    const view = render(<AliasesListEntry alias={'mock-alias-other'} />)
    expect(view.container).toMatchSnapshot()
    const buttonMakePrimary = await screen.findByTitle('editor.aliases.makePrimary')
    await act<void>(() => {
      buttonMakePrimary.click()
    })
    expect(AliasModule.markAliasAsPrimary).toHaveBeenCalledWith('mock-alias-other')
    expect(NoteDetailsReduxModule.updateMetadata).toHaveBeenCalled()
  })

  it('renders an AliasesListEntry that is not primary', () => {
    mockNotePermissions('test', 'test', undefined, {
      noteDetails: { primaryAlias: 'mock-alias-primary' },
    })
    const view = render(<AliasesListEntry alias={'mock-alias-other'} />)
    expect(view.container).toMatchSnapshot()
  })

  it('disables remove button if not owner', async () => {
    mockNotePermissions('test', 'read', undefined, {
      noteDetails: { primaryAlias: 'mock-alias-primary' },
    })
    const view = render(<AliasesListEntry alias={'mock-alias-primary'} />)
    expect(view.container).toMatchSnapshot()
    const buttonRemove = await screen.findByTitle('editor.aliases.removeAlias')
    expect(buttonRemove).toBeDisabled()
  })
})
