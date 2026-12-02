/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common'
import { Injectable } from '@nestjs/common'
import type { Observable } from 'rxjs'

import type { NoteService } from '../../../notes/note.service'
import { extractNoteIdFromRequest } from '../extract-note-id-from-request'
import type { CompleteRequest } from '../request.type'

/**
 * Saves the note identified by the `noteAlias` URL parameter
 * under the `note` property of the request object.
 */
@Injectable()
export class GetNoteIdInterceptor implements NestInterceptor {
  constructor(private noteService: NoteService) {}

  async intercept<T>(context: ExecutionContext, next: CallHandler): Promise<Observable<T>> {
    const request: CompleteRequest = context.switchToHttp().getRequest()
    const noteId = await extractNoteIdFromRequest(request, this.noteService)
    if (noteId !== undefined) {
      request.noteId = noteId
    }
    return next.handle()
  }
}
