/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ConfigFactoryKeyHost } from '@nestjs/config'
import { registerAs } from '@nestjs/config'
import type { ConfigFactory } from '@nestjs/config/dist/interfaces'

import type { ExternalServicesConfig } from '../external-services.config'

export function createDefaultMockExternalServicesConfig(): ExternalServicesConfig {
  return {
    plantumlServer: 'https://plantuml.example.com',
    imageProxy: 'https://imageProxy.example.com',
  }
}

export function registerExternalServiceConfig(
  externalServicesConfig: ExternalServicesConfig,
): ConfigFactory<ExternalServicesConfig> & ConfigFactoryKeyHost<ExternalServicesConfig> {
  return registerAs('externalServicesConfig', (): ExternalServicesConfig => externalServicesConfig)
}

export default registerExternalServiceConfig(createDefaultMockExternalServicesConfig())
