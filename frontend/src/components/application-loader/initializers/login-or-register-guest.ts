/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { logInGuest, registerGuest } from '../../../api/auth/guest'
import { RateLimitError } from '../../../api/common/api-error'
import { store } from '../../../redux'
import { LocalStorageKey } from '../../../utils/local-storage-key'
import { Logger } from '../../../utils/logger'
import { fetchAndSetUser } from '../../login-page/utils/fetch-and-set-user'

const logger = new Logger('LoginOrRegisterGuest')

/**
 * Handles the auth process towards the backend for guests
 * If a user is already logged in, nothing happens.
 * If there is a guest uuid in local storage, the guest with that uuid is logged in.
 * If there is no guest uuid in local storage, a new guest is registered and logged in.
 * The uuid is stored in local storage afterward.
 *
 * @param ignoreSavedUuid If true, the function will not check for a saved guest uuid in local storage.
 *
 * @throws RateLimitError if the rate limit is exceeded back to the application-loader
 */
export const loginOrRegisterGuest = async (ignoreSavedUuid?: boolean): Promise<void> => {
  const userState = store.getState().user
  if (userState !== null) {
    return
  }
  const guestUuid = ignoreSavedUuid ? null : window.localStorage.getItem(LocalStorageKey.GUEST_UUID)
  if (guestUuid === null) {
    try {
      const { uuid } = await registerGuest()
      window.localStorage.setItem(LocalStorageKey.GUEST_UUID, uuid)
      await fetchAndSetUser()
    } catch (error: unknown) {
      if (error instanceof RateLimitError) {
        throw error
      }
      logger.error('Error registering guest user', error)
    }
    return
  }
  try {
    await logInGuest(guestUuid)
    await fetchAndSetUser()
  } catch (error: unknown) {
    if (error instanceof RateLimitError) {
      throw error
    }
    logger.error('Error logging in guest user', error)
    await loginOrRegisterGuest(true)
  }
}
