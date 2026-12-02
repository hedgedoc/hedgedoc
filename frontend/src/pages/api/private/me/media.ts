/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { MediaUploadInterface } from '@hedgedoc/commons'
import type { NextApiRequest, NextApiResponse } from 'next'

import { HttpMethod, respondToMatchingRequest } from '../../../../handler-utils/respond-to-matching-request'

const handler = (req: NextApiRequest, res: NextApiResponse) => {
  respondToMatchingRequest<MediaUploadInterface[]>(HttpMethod.GET, req, res, [
    {
      username: 'tilman',
      createdAt: '2022-03-20T20:36:32Z',
      uuid: '5355ed83-7e12-4db0-95ed-837e124db08c',
      fileName: 'dummy.png',
      linkedNoteCount: 1,
    },
    {
      username: 'tilman',
      createdAt: '2022-03-20T20:36:57+0000',
      uuid: '656745ab-fbf9-47f1-a745-abfbf9a7f10c',
      fileName: 'dummy2.png',
      linkedNoteCount: 1,
    },
  ])
}

export default handler
