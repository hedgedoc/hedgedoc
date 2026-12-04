/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type {
  MediaUploadInterface,
  NoteInterface,
  NoteMediaDeletionInterface,
  NoteMetadataInterface,
  NotePermissionsInterface,
} from '@hedgedoc/commons'

import { DeleteApiRequestBuilder } from '../common/api-request-builder/delete-api-request-builder'
import { GetApiRequestBuilder } from '../common/api-request-builder/get-api-request-builder'
import { PostApiRequestBuilder } from '../common/api-request-builder/post-api-request-builder'

/**
 * Retrieves the content and metadata about the specified note.
 *
 * @param noteAlias The id or alias of the note.
 *
 * @returns Content and metadata of the specified note.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const getNote = async (noteAlias: string, baseUrl?: string): Promise<NoteInterface> => {
  const response = await new GetApiRequestBuilder<NoteInterface>('notes/' + noteAlias, baseUrl).sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Retrieves the metadata of the specified note.
 *
 * @param noteAlias The id or alias of the note.
 *
 * @returns Metadata of the specified note.
 */
export const getNoteMetadata = async (noteAlias: string): Promise<NoteMetadataInterface> => {
  const response = await new GetApiRequestBuilder<NoteMetadataInterface>(`notes/${noteAlias}/metadata`).sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Retrieves the permissions of the specified note.
 *
 * @param noteAlias The id or alias of the note.
 *
 * @returns Permissions of the specified note.
 */
export const getNotePermissions = async (noteAlias: string): Promise<NotePermissionsInterface> => {
  const response = await new GetApiRequestBuilder<NotePermissionsInterface>(
    `notes/${noteAlias}/metadata/permissions`,
  ).sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Returns a list of media objects associated with the specified note.
 *
 * @param noteAlias The id or alias of the note.
 *
 * @returns List of media object metadata associated with specified note.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const getMediaForNote = async (noteAlias: string): Promise<MediaUploadInterface[]> => {
  const response = await new GetApiRequestBuilder<MediaUploadInterface[]>(`notes/${noteAlias}/media`).sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Creates a new note with a given markdown content.
 *
 * @param markdown The content of the new note.
 *
 * @returns Content and metadata of the new note.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const createNote = async (markdown: string): Promise<NoteInterface> => {
  const response = await new PostApiRequestBuilder<NoteInterface, void>('notes')
    .withHeader('Content-Type', 'text/markdown')
    .withBody(markdown)
    .sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Creates a new note with a given markdown content and a defined primary alias.
 *
 * @param markdown The content of the new note.
 * @param primaryAlias The primary alias of the new note.
 *
 * @returns Content and metadata of the new note.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const createNoteWithPrimaryAlias = async (markdown: string, primaryAlias: string): Promise<NoteInterface> => {
  const response = await new PostApiRequestBuilder<NoteInterface, void>('notes/' + primaryAlias)
    .withHeader('Content-Type', 'text/markdown')
    .withBody(markdown)
    .sendRequest()
  return await response.asParsedJsonObject()
}

/**
 * Deletes the specified note.
 *
 * @param noteAlias The id or alias of the note to delete.
 * @param keepMedia Whether to keep the uploaded media associated with the note.
 *
 * @throws {Error} When the api request wasn't successful.
 */
export const deleteNote = async (noteAlias: string, keepMedia: boolean): Promise<void> => {
  await new DeleteApiRequestBuilder<void, NoteMediaDeletionInterface>('notes/' + noteAlias)
    .withJsonBody({
      keepMedia,
    })
    .sendRequest()
}
