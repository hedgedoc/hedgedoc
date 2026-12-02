/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { MediaBackendType } from '@hedgedoc/commons'
import type { ConfigFactoryKeyHost } from '@nestjs/config'
import { registerAs } from '@nestjs/config'
import type { ConfigFactory } from '@nestjs/config/dist/interfaces'

import type { MediaConfig } from '../media.config'

export function createDefaultMockMediaConfig(): MediaConfig {
  return {
    backend: {
      type: MediaBackendType.FILESYSTEM,
      filesystem: {
        uploadPath: 'test_uploads' + Math.floor(Math.random() * 100000).toString(),
      },
    },
    maxUploadSize: 20 * 1024 * 1024, // 20 MB
  }
}

export function registerMediaConfig(
  mediaConfig: MediaConfig,
): ConfigFactory<MediaConfig> & ConfigFactoryKeyHost<MediaConfig> {
  return registerAs('mediaConfig', (): MediaConfig => mediaConfig)
}

export default registerMediaConfig(createDefaultMockMediaConfig())
