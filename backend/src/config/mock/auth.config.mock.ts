/*
 * SPDX-FileCopyrightText: 2024 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ConfigFactoryKeyHost } from '@nestjs/config'
import { registerAs } from '@nestjs/config'
import type { ConfigFactory } from '@nestjs/config/dist/interfaces'

import type { AuthConfig } from '../auth.config'

export function createDefaultMockAuthConfig(): AuthConfig {
  return {
    allowProfileEdits: true,
    allowChooseUsername: true,
    session: {
      secret: 'long-but-still-insecure-session-secret',
      lifetime: 1209600000,
    },
    local: {
      enableLogin: true,
      enableRegister: true,
      minimalPasswordStrength: 2,
    },
    ldap: [],
    oidc: [],
  }
}

export function registerAuthConfig(
  authConfig: AuthConfig,
): ConfigFactory<AuthConfig> & ConfigFactoryKeyHost<AuthConfig> {
  return registerAs('authConfig', (): AuthConfig => authConfig)
}

export default registerAuthConfig(createDefaultMockAuthConfig())
