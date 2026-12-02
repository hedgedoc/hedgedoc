/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { PendingUserInfoInterface } from '@hedgedoc/commons'
import type { PendingUserConfirmationInterface } from '@hedgedoc/commons'

import { DeleteApiRequestBuilder } from '../common/api-request-builder/delete-api-request-builder'
import { GetApiRequestBuilder } from '../common/api-request-builder/get-api-request-builder'
import { PutApiRequestBuilder } from '../common/api-request-builder/put-api-request-builder'

/**
 * Fetches the pending user information.
 *
 * @returns The pending user information.
 */
export const getPendingUserInfo = async (): Promise<PendingUserInfoInterface> => {
  const response = await new GetApiRequestBuilder<PendingUserInfoInterface>('auth/pending-user').sendRequest()
  return await response.asParsedJsonObject()
}

/** Cancels the pending user. */
export const cancelPendingUser = async (): Promise<void> => {
  await new DeleteApiRequestBuilder<void>('auth/pending-user').sendRequest()
}

/**
 * Confirms the pending user with updated user information.
 *
 * @param updatedUserInfo The updated user information.
 */
export const confirmPendingUser = async (updatedUserInfo: PendingUserConfirmationInterface): Promise<void> => {
  await new PutApiRequestBuilder<void, PendingUserConfirmationInterface>('auth/pending-user')
    .withJsonBody(updatedUserInfo)
    .sendRequest()
}
