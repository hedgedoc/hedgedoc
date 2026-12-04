/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Module } from '@nestjs/common'

import { PermissionsModule } from '../permissions/permissions.module'
import { AzureBackend } from './backends/azure-backend'
import { FilesystemBackend } from './backends/filesystem-backend'
import { ImgurBackend } from './backends/imgur-backend'
import { S3Backend } from './backends/s3-backend'
import { WebdavBackend } from './backends/webdav-backend'
import { MediaService } from './media.service'

@Module({
  imports: [PermissionsModule],
  providers: [MediaService, FilesystemBackend, AzureBackend, ImgurBackend, S3Backend, WebdavBackend],
  exports: [MediaService],
})
export class MediaModule {}
