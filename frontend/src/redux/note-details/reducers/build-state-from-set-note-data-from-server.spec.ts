/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { NoteTextDirection, NoteType } from '@hedgedoc/commons'
import type { NoteInterface } from '@hedgedoc/commons'
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals'
import { Mock } from 'ts-mockery'

import * as buildStateFromUpdatedMarkdownContentModule from '../build-state-from-updated-markdown-content'
import type { NoteDetails } from '../types'
import { buildStateFromServerInterface } from './build-state-from-set-note-data-from-server'

jest.mock('../build-state-from-updated-markdown-content')

describe('build state from set note data from server', () => {
  const buildStateFromUpdatedMarkdownContentMock = jest.spyOn(
    buildStateFromUpdatedMarkdownContentModule,
    'buildStateFromUpdatedMarkdownContent',
  )
  const mockedNoteDetails = Mock.of<NoteDetails>()

  beforeAll(() => {
    buildStateFromUpdatedMarkdownContentMock.mockImplementation(() => mockedNoteDetails)
  })

  afterAll(() => {
    buildStateFromUpdatedMarkdownContentMock.mockReset()
  })

  it('builds a new state from the given note dto', () => {
    const noteInterface: NoteInterface = {
      content: 'line1\nline2',
      metadata: {
        primaryAlias: 'alias',
        version: 5678,
        aliases: ['alias'],
        createdAt: '2012-05-25T09:08:34.123',
        description: 'description',
        editedBy: ['editedBy'],
        permissions: {
          owner: 'username',
          sharedToGroups: [
            {
              canEdit: true,
              groupName: 'groupName',
            },
          ],
          sharedToUsers: [
            {
              canEdit: true,
              username: 'shareusername',
            },
          ],
          publiclyVisible: false,
        },
        tags: ['tag'],
        title: 'title',
        updatedAt: '2020-05-25T09:08:34.123',
        lastUpdatedBy: 'updateusername',
      },
      editedByAtPosition: [
        {
          endPosition: 5,
          createdAt: 'createdAt',
          startPosition: 9,
          updatedAt: 'updatedAt',
          username: 'userName',
        },
      ],
    }

    const convertedNoteDetails: NoteDetails = {
      frontmatter: {
        title: '',
        description: '',
        tags: [],
        robots: '',
        lang: 'en',
        license: '',
        dir: NoteTextDirection.LTR,
        breaks: true,
        type: NoteType.DOCUMENT,
        opengraph: {},
        slideOptions: {
          transition: 'zoom',
          autoSlide: 0,
          autoSlideStoppable: true,
          backgroundTransition: 'fade',
          slideNumber: false,
        },
      },
      startOfContentLineOffset: 0,
      title: 'title',
      selection: { from: 0 },
      markdownContent: {
        plain: 'line1\nline2',
        lines: ['line1', 'line2'],
        lineStartIndexes: [0, 6],
      },
      firstHeading: '',
      rawFrontmatter: '',
      createdAt: '2012-05-25T09:08:34.123',
      updatedAt: '2020-05-25T09:08:34.123',
      lastUpdatedBy: 'updateusername',
      aliases: ['alias'],
      primaryAlias: 'alias',
      version: 5678,
      editedBy: ['editedBy'],
      permissions: {
        owner: 'username',
        sharedToGroups: [
          {
            canEdit: true,
            groupName: 'groupName',
          },
        ],
        sharedToUsers: [
          {
            canEdit: true,
            username: 'shareusername',
          },
        ],
        publiclyVisible: false,
      },
    }

    const result = buildStateFromServerInterface(noteInterface)
    expect(result).toEqual(mockedNoteDetails)
    expect(buildStateFromUpdatedMarkdownContentMock).toHaveBeenCalledWith(convertedNoteDetails, 'line1\nline2')
  })
})
