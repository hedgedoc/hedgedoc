/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { BrandingInterface } from '@hedgedoc/commons'
import { useMemo } from 'react'

import { useFrontendConfig } from '../frontend-config-context/use-frontend-config'

/**
 * Extracts the branding from the config.
 *
 * @returns The branding configuration or null if no branding has been configured
 */
export const useBrandingDetails = (): null | BrandingInterface => {
  const branding = useFrontendConfig().branding

  return useMemo(() => {
    return branding.name === null && branding.logo === null ? null : branding
  }, [branding])
}
