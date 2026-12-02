/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { MutableRefObject } from 'react'
import { useCallback } from 'react'

import { Logger } from '../../../utils/logger'
import type { ScrollSource } from '../editor-page-content'

const log = new Logger('useSetScrollSource')

/**
 * Provides a function that updates the given {@link ScrollSource} reference to a given value.
 *
 * @param scrollSourceRef The reference to update.
 * @param targetScrollSource The value that should be set in the reference.
 *
 * @returns The function that sets the reference
 */
export const useSetScrollSource = (
  scrollSourceRef: MutableRefObject<ScrollSource>,
  targetScrollSource: ScrollSource,
) => {
  return useCallback(() => {
    if (scrollSourceRef.current !== targetScrollSource) {
      scrollSourceRef.current = targetScrollSource
      log.debug(`Make ${targetScrollSource} scroll source`)
    }
  }, [scrollSourceRef, targetScrollSource])
}
