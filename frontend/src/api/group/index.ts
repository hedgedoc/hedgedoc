/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { GroupInfoInterface } from '@hedgedoc/commons'

import { GetApiRequestBuilder } from '../common/api-request-builder/get-api-request-builder'

/**
 * Retrieves information about a group with a given name.
 *
 * @param groupName The name of the group.
 *
 * @returns Information about the group.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const getGroup = async (groupName: string): Promise<GroupInfoInterface> => {
  const response = await new GetApiRequestBuilder<GroupInfoInterface>('groups/' + groupName).sendRequest()
  return await response.asParsedJsonObject()
}
