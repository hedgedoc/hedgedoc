/*
 * SPDX-FileCopyrightText: 2023 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMemo } from 'react'

import { useFrontendConfig } from '../../components/common/frontend-config-context/use-frontend-config'

/**
 * Calculates the app title with branding if set.
 *
 * @returns The app title with branding.
 */
export const useAppTitle = (): string => {
  const brandingName = useFrontendConfig().branding.name

  return useMemo(() => {
    return 'HedgeDoc' + (brandingName ? ` @ ${brandingName}` : '')
  }, [brandingName])
}
