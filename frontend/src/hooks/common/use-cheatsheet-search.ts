/*
 * SPDX-FileCopyrightText: 2024 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { Orama, Results } from '@orama/orama'
import { create, insertMultiple, search } from '@orama/orama'
import { useMemo } from 'react'

export interface CheatsheetSearchIndexEntry {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly example: string
  readonly extensionId: string
}

/**
 * Generate document search index and provide functions to search.
 *
 * @param entries The list of entries to build the search index from.
 * @param searchTerm What to search for.
 *
 * @returns An array of the search results
 */
export const useCheatsheetSearch = (
  entries: CheatsheetSearchIndexEntry[],
  searchTerm: string,
): CheatsheetSearchIndexEntry[] => {
  const searchIndex = useMemo(() => {
    const db = create({
      schema: {
        id: 'string',
        title: 'string',
        description: 'string',
        example: 'string',
        extensionId: 'string',
      } as const,
    })
    void insertMultiple(db, entries)
    return db as Orama<CheatsheetSearchIndexEntry>
  }, [entries])

  return useMemo(() => {
    if (searchIndex === undefined || searchTerm === '') {
      return entries
    }
    const rawResults = search(searchIndex, {
      term: searchTerm,
      tolerance: 1,
      properties: ['title', 'description', 'example'],
      boost: {
        title: 3,
        description: 2,
        example: 1,
      },
      limit: entries.length,
    }) as Results<CheatsheetSearchIndexEntry>
    return rawResults.hits.map((entry) => entry.document)
  }, [entries, searchIndex, searchTerm])
}
