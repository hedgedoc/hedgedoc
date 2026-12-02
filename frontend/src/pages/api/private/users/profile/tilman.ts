/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { UserInfoInterface } from '@hedgedoc/commons'
import type { NextApiRequest, NextApiResponse } from 'next'

import { HttpMethod, respondToMatchingRequest } from '../../../../../handler-utils/respond-to-matching-request'

const handler = (req: NextApiRequest, res: NextApiResponse): void => {
  respondToMatchingRequest<UserInfoInterface>(HttpMethod.GET, req, res, {
    username: 'tilman',
    displayName: 'Tilman',
    photoUrl: '/public/img/avatar.png',
  })
}

export default handler
