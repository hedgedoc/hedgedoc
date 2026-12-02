/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { PermissionLevel } from '@hedgedoc/commons'
import type { ConfigFactoryKeyHost } from '@nestjs/config'
import { registerAs } from '@nestjs/config'
import type { ConfigFactory } from '@nestjs/config/dist/interfaces'

import type { NoteConfig } from '../note.config'

export function createDefaultMockNoteConfig(): NoteConfig {
  return {
    maxLength: 100000,
    forbiddenAliases: ['forbidden'],
    permissions: {
      maxGuestLevel: PermissionLevel.FULL,
      default: {
        everyone: PermissionLevel.READ,
        loggedIn: PermissionLevel.WRITE,
        publiclyVisible: false,
      },
    },
    revisionRetentionDays: 0,
    persistInterval: 10,
  }
}

export function registerNoteConfig(
  noteConfig: NoteConfig,
): ConfigFactory<NoteConfig> & ConfigFactoryKeyHost<NoteConfig> {
  return registerAs('noteConfig', (): NoteConfig => noteConfig)
}

export default registerNoteConfig(createDefaultMockNoteConfig())
