/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ConfigFactoryKeyHost } from '@nestjs/config'
import { registerAs } from '@nestjs/config'
import type { ConfigFactory } from '@nestjs/config/dist/interfaces'

import type { SecurityConfig } from '../security.config'

export function createDefaultMockSecurityConfig(): SecurityConfig {
  return {
    rateLimit: {
      publicApi: {
        max: 150,
        window: 300,
      },
      authenticated: {
        max: 900,
        window: 300,
      },
      unauthenticated: {
        max: 100,
        window: 300,
      },
      auth: {
        max: 40,
        window: 900,
      },
      bypass: [],
    },
  }
}

export function registerSecurityConfig(
  securityConfig: SecurityConfig,
): ConfigFactory<SecurityConfig> & ConfigFactoryKeyHost<SecurityConfig> {
  return registerAs('securityConfig', (): SecurityConfig => securityConfig)
}

export default registerSecurityConfig(createDefaultMockSecurityConfig())
