/*
 * SPDX-FileCopyrightText: 2026 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Controller, Get, Param, Res } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import type { FastifyReply } from 'fastify'

import { OpenApi } from '../api/utils/decorators/openapi.decorator'
import { RequestUserId } from '../api/utils/decorators/request-user-id.decorator'
import { PermissionError } from '../errors/errors'
import type { ConsoleLoggerService } from '../logger/console-logger.service'
import type { MediaService } from '../media/media.service'

@OpenApi()
@ApiTags('media-redirect')
@Controller()
export class MediaRedirectController {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private mediaService: MediaService,
  ) {
    this.logger.setContext(MediaRedirectController.name)
  }

  @Get(':uuid')
  @OpenApi(200, 302, 404, 500)
  async getMedia(
    @RequestUserId({ allowAnonymous: true }) userId: number | null,
    @Param('uuid') uuid: string,
    @Res() response: FastifyReply,
  ): Promise<void> {
    if (!(await this.mediaService.canUserAccessUpload(userId, uuid))) {
      throw new PermissionError('You do not have permission to access this media upload.')
    }
    const fileResponse = await this.mediaService.getFileResponse(uuid)
    if (fileResponse.type === 'redirect') {
      await response.redirect(fileResponse.url)
      return
    }
    await response
      .header('Content-Type', fileResponse.contentType)
      .header('Content-Length', fileResponse.buffer.byteLength)
      .header('Content-Disposition', `attachment; filename="${fileResponse.fileName}"`)
      .status(200)
      .send(fileResponse.buffer)
  }
}
