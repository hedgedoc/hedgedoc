/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { userIsOwner } from '@hedgedoc/commons'
import { useMemo } from 'react'

import { useApplicationState } from './use-application-state'

/**
 * Determines if the current user is the owner of the current note.
 *
 * @returns True, if the current user is owner.
 */
export const useIsOwner = (): boolean => {
  const me: string | null | undefined = useApplicationState((state) => state.user?.username)
  const permissions = useApplicationState((state) => state.noteDetails?.permissions)

  return useMemo(() => (permissions === undefined ? false : userIsOwner(permissions, me)), [permissions, me])
}
