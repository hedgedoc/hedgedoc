/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { AuthProviderType } from '@hedgedoc/commons'
import type { FieldNameNote, FieldNameUser, Note, User } from '@hedgedoc/database'
import type { FastifyRequest } from 'fastify'

import type { SessionState } from '../../sessions/session-state'

export type CompleteRequest = FastifyRequest & {
  userId?: User[FieldNameUser.id]
  authProviderType?: AuthProviderType
  noteId?: Note[FieldNameNote.id]
  session?: SessionState
}

export type RequestWithSession = FastifyRequest & {
  session: SessionState
}
