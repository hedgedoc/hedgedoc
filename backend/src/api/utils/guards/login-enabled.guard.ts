/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { CanActivate } from '@nestjs/common'
import { Inject, Injectable } from '@nestjs/common'

import type { AuthConfig } from '../../../config/auth.config'
import authConfiguration from '../../../config/auth.config'
import { FeatureDisabledError } from '../../../errors/errors'
import type { ConsoleLoggerService } from '../../../logger/console-logger.service'

@Injectable()
export class LoginEnabledGuard implements CanActivate {
  constructor(
    private readonly logger: ConsoleLoggerService,
    @Inject(authConfiguration.KEY)
    private authConfig: AuthConfig,
  ) {
    this.logger.setContext(LoginEnabledGuard.name)
  }

  canActivate(): boolean {
    if (!this.authConfig.local.enableLogin) {
      throw new FeatureDisabledError('Local auth is disabled.', this.logger.getContext(), 'canActivate')
    }
    return true
  }
}
