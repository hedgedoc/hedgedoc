/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { Message } from '@hedgedoc/commons'
import { MessageType, RealtimeDoc } from '@hedgedoc/commons'
import { Logger } from '@nestjs/common'
import type { EventMap, Listener } from 'eventemitter2'
import { EventEmitter2 } from 'eventemitter2'

import type { RealtimeConnection } from './realtime-connection'

export interface RealtimeNoteEventMap extends EventMap {
  destroy: () => void
  beforeDestroy: () => void
  clientAdded: (client: RealtimeConnection) => void
  clientRemoved: (client: RealtimeConnection) => void

  yDocUpdate: (update: number[], origin: unknown) => void
}

const LIFETIME_WITHOUT_CLIENTS = 10 * 1000 // 10 seconds

/** Represents a note currently being edited by a number of clients. */
export class RealtimeNote extends EventEmitter2<RealtimeNoteEventMap> {
  protected logger: Logger
  private readonly doc: RealtimeDoc
  private readonly clients = new Set<RealtimeConnection>()
  private readonly clientAddedListener: Listener
  private isClosing = false
  private destroyEventTimer: NodeJS.Timeout | null = null

  /**
   * Creates a new realtime note for the given note id and initial text content.
   *
   * @param noteId The id of the note that is being edited.
   * @param initialTextContent The initial text content of the note.
   * @param initialYjsState The initial yjs state of the note, if available.
   */
  constructor(
    private readonly noteId: number,
    initialTextContent: string,
    initialYjsState?: number[],
  ) {
    super()
    this.logger = new Logger(`${RealtimeNote.name} ${noteId}`)
    this.doc = new RealtimeDoc(initialTextContent, initialYjsState)
    const length = this.doc.getCurrentContent().length
    this.logger.debug(
      `New realtime session for note ${noteId} created. Length of initial content: ${length} characters`,
    )
    this.clientAddedListener = this.on(
      'clientAdded',
      () => {
        if (this.destroyEventTimer) {
          clearTimeout(this.destroyEventTimer)
          this.destroyEventTimer = null
        }
      },
      {
        objectify: true,
      },
    ) as Listener
  }

  /**
   * Connects a new client to the note
   * For this purpose a {@link RealtimeConnection} is created and added to the client map.
   *
   * @param client The websocket connection to the client.
   */
  public addClient(client: RealtimeConnection): void {
    this.clients.add(client)
    this.logger.debug(`User '${client.getDisplayName()}' connected`)
    this.emit('clientAdded', client)
  }

  /**
   * Disconnects the given websocket client while cleaning-up if it was the last user in the realtime note.
   *
   * @param client The websocket client that disconnects.
   */
  public removeClient(client: RealtimeConnection): void {
    this.clients.delete(client)
    this.logger.debug(`User '${client.getDisplayName()}' disconnected. ${this.clients.size} clients left.`)
    this.emit('clientRemoved', client)

    if (this.canBeDestroyed()) {
      this.destroyEventTimer = setTimeout(() => {
        if (this.canBeDestroyed()) {
          this.destroy()
        }
      }, LIFETIME_WITHOUT_CLIENTS)
    }
  }

  /**
   * Destroys the current realtime note by deleting the yjs doc and disconnecting all clients.
   *
   * @throws Error if note has already been destroyed
   */
  public destroy(): void {
    if (this.isClosing) {
      throw new Error('Note already destroyed')
    }
    this.logger.debug('Destroying realtime note.')
    this.emit('beforeDestroy')
    this.isClosing = true
    this.doc.destroy()
    this.clients.forEach((value) => value.getTransporter().disconnect())
    this.clientAddedListener.off()
    this.emit('destroy')
  }

  /**
   * Checks if there are still clients connected to this note.
   *
   * @returns True if there are still clients connected, otherwise false
   */
  public hasConnections(): boolean {
    return this.clients.size !== 0
  }

  /**
   * Returns all {@link RealtimeConnection} currently hold by this note.
   *
   * @returns An array of {@link RealtimeConnection}s
   */
  public getConnections(): RealtimeConnection[] {
    return [...this.clients]
  }

  /**
   * Gets the {@link RealtimeDoc} for the note.
   *
   * @returns The {@link RealtimeDoc} for the note
   */
  public getRealtimeDoc(): RealtimeDoc {
    return this.doc
  }

  /**
   * Gets the id of the note that is edited.
   *
   * @returns The note id
   */
  public getNoteId(): number {
    return this.noteId
  }

  /**
   * Announces to all clients that the metadata of the note has been changed,
   * for example on a permission change or a revision being saved.
   */
  public announceMetadataUpdate(): void {
    this.sendToAllClients({ type: MessageType.METADATA_UPDATED })
  }

  /** Announces to all clients that the permissions of the note have been changed. */
  public announcePermissionsUpdate(): void {
    this.sendToAllClients({ type: MessageType.PERMISSIONS_UPDATED })
  }

  /** Announces to all clients that the aliases of the note have been changed. */
  public announceAliasesUpdate(primaryAlias?: string): void {
    this.sendToAllClients({ type: MessageType.ALIASES_UPDATED, payload: { primaryAlias } })
  }

  /** Announces to all clients that the note has been deleted. */
  public announceNoteDeletion(): void {
    this.sendToAllClients({ type: MessageType.DOCUMENT_DELETED })
  }

  /**
   * Broadcasts the given content to all connected clients.
   *
   * @param content The binary message to broadcast.
   */
  private sendToAllClients(content: Message<MessageType>): void {
    this.getConnections().forEach((connection) => {
      connection.getTransporter().sendMessage(content)
    })
  }

  /**
   * Indicates if a realtime note is ready to get destroyed.
   *
   * @returns True if the note can be destroyed, otherwise false
   */
  private canBeDestroyed(): boolean {
    return !this.hasConnections() && !this.isClosing
  }
}
