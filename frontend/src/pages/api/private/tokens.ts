/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ApiTokenInterface } from '@hedgedoc/commons'
import type { NextApiRequest, NextApiResponse } from 'next'

import { HttpMethod, respondToMatchingRequest } from '../../../handler-utils/respond-to-matching-request'

const handler = (req: NextApiRequest, res: NextApiResponse) => {
  respondToMatchingRequest<ApiTokenInterface[]>(HttpMethod.GET, req, res, [
    {
      label: 'Demo-App',
      keyId: 'demo',
      createdAt: '2021-11-20T23:54:13+01:00',
      lastUsedAt: '2021-11-20T23:54:13+01:00',
      validUntil: '2022-11-20',
    },
    {
      label: 'CLI @ Test-PC',
      keyId: 'cli',
      createdAt: '2021-11-20T23:54:13+01:00',
      lastUsedAt: '2021-11-20T23:54:13+01:00',
      validUntil: '2021-11-20',
    },
  ])
}

export default handler
