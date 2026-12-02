/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { FrontendConfigInterface } from '@hedgedoc/commons'

import { isBuildTime } from '../../utils/test-modes'
import { GetApiRequestBuilder } from '../common/api-request-builder/get-api-request-builder'

/**
 * Fetches the frontend config from the backend.
 *
 * @returns The frontend config.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const getConfig = async (baseUrl?: string): Promise<FrontendConfigInterface | undefined> => {
  if (isBuildTime) {
    return undefined
  }
  const response = await new GetApiRequestBuilder<FrontendConfigInterface>('config', baseUrl)
    .withCustomOptions({ next: { revalidate: 60 }, cache: undefined })
    .sendRequest()
  return await response.asParsedJsonObject()
}
