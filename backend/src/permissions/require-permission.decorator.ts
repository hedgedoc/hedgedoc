/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { PermissionLevel } from '@hedgedoc/commons'
import type { CustomDecorator } from '@nestjs/common'
import { SetMetadata } from '@nestjs/common'

export const PERMISSION_METADATA_KEY = 'requiredPermission'

/**
 * This decorator gathers the {@link PermissionLevel} a user must hold for the {@link PermissionsGuard}
 *
 * @param permissionLevel The required permission for the decorated action.
 *
 * @returns The custom decorator action
 */

export function RequirePermission(permissionLevel: PermissionLevel): CustomDecorator {
  return SetMetadata(PERMISSION_METADATA_KEY, permissionLevel)
}
