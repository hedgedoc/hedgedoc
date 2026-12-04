/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { UserInfoInterface } from '@hedgedoc/commons'

import { GetApiRequestBuilder } from '../common/api-request-builder/get-api-request-builder'

/**
 * Retrieves information about a specific user while using a cache to avoid many requests for the same username.
 *
 * @param username The username of interest.
 *
 * @returns Metadata about the requested user.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const getUserInfo = async (username: string): Promise<UserInfoInterface> => {
  const response = await new GetApiRequestBuilder<UserInfoInterface>(`users/profile/${username}`).sendRequest()
  return await response.asParsedJsonObject()
}
