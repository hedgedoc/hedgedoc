/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'

import type { FrontendConfigDto } from '../../../dtos/frontend-config.dto'
import type { FrontendConfigService } from '../../../frontend-config/frontend-config.service'
import type { ConsoleLoggerService } from '../../../logger/console-logger.service'
import { OpenApi } from '../../utils/decorators/openapi.decorator'

@ApiTags('config')
@Controller('config')
export class ConfigController {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private frontendConfigService: FrontendConfigService,
  ) {
    this.logger.setContext(ConfigController.name)
  }

  @Get()
  @OpenApi(200)
  async getFrontendConfig(): Promise<FrontendConfigDto> {
    return await this.frontendConfigService.getFrontendConfig()
  }
}
