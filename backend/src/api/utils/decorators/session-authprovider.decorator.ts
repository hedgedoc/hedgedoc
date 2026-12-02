/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ExecutionContext } from '@nestjs/common'
import { createParamDecorator, InternalServerErrorException } from '@nestjs/common'

import type { CompleteRequest } from '../request.type'

/**
 * Extracts the auth provider identifier from a session inside a request.
 *
 * Will throw an {@link InternalServerErrorException} if no identifier is present.
 */

export const SessionAuthProvider = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request: CompleteRequest = ctx.switchToHttp().getRequest()
  if (!request.session?.loginAuthProviderType) {
    // We should have an auth provider here, otherwise something is wrong
    throw new InternalServerErrorException('Session is missing an auth provider identifier')
  }
  return request.session.loginAuthProviderType
})
