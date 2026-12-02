/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { MediaUploadInterface } from '@hedgedoc/commons'
import type { NextApiRequest, NextApiResponse } from 'next'

import { HttpMethod, respondToMatchingRequest } from '../../../handler-utils/respond-to-matching-request'
import { isMockMode, isTestMode } from '../../../utils/test-modes'

const handler = async (req: NextApiRequest, res: NextApiResponse): Promise<void> => {
  if (isMockMode && !isTestMode) {
    await new Promise((resolve) => {
      setTimeout(resolve, 3000)
    })
  }

  respondToMatchingRequest<MediaUploadInterface>(
    HttpMethod.POST,
    req,
    res,
    {
      uuid: 'e81f57cd-5866-4253-9f57-cd5866a253ca',
      fileName: 'avatar.png',
      linkedNoteCount: 1,
      username: 'test',
      createdAt: '2022-02-27T21:54:23.856Z',
    },
    201,
  )
}

export default handler
