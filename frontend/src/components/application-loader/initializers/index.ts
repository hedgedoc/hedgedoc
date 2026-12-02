/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { refreshCsrfToken } from '../../../redux/csrf-token/methods'
import { loadFromLocalStorage } from '../../../redux/editor-config/methods'
import { LocalStorageKey } from '../../../utils/local-storage-key'
import { Logger } from '../../../utils/logger'
import { isDevMode, isTestMode } from '../../../utils/test-modes'
import { fetchAndSetUser } from '../../login-page/utils/fetch-and-set-user'
import { loadDarkMode } from './load-dark-mode'
import { loginOrRegisterGuest } from './login-or-register-guest'
import { setUpI18n } from './setupI18n'

const logger = new Logger('Application Loader')

/** Create a custom delay in the loading of the application. */
const customDelay: () => Promise<void> = async () => {
  if ((isDevMode || isTestMode) && (window.location.search.startsWith('?customDelay=') || isCustomDelayActive())) {
    return await new Promise((resolve) => setTimeout(resolve, 500000000))
  } else {
    return await Promise.resolve()
  }
}

const isCustomDelayActive = (): boolean => {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined' &&
      window.localStorage.getItem(LocalStorageKey.CUSTOM_DELAY) !== null
    )
  } catch {
    return false
  }
}

export interface InitTask {
  name: string
  task: () => Promise<void>
}

const fetchUserInformation = async (): Promise<void> => {
  try {
    await fetchAndSetUser()
  } catch {
    logger.error("Couldn't load user. Probably not logged in.")
  }
}

/** Create a list of tasks, that need to be fulfilled on startup. */
export const createSetUpTaskList = (): InitTask[] => {
  return [
    {
      name: 'Load CSRF token',
      task: refreshCsrfToken,
    },
    {
      name: 'Load dark mode',
      task: loadDarkMode,
    },
    {
      name: 'Load Translations',
      task: setUpI18n,
    },
    {
      name: 'Fetch user information',
      task: fetchUserInformation,
    },
    {
      name: 'Register or login guest user',
      task: loginOrRegisterGuest,
    },
    {
      name: 'Load preferences',
      task: loadFromLocalStorageAsync,
    },
    {
      name: 'Add Delay',
      task: customDelay,
    },
  ]
}

const loadFromLocalStorageAsync = (): Promise<void> => {
  loadFromLocalStorage()
  return Promise.resolve()
}
