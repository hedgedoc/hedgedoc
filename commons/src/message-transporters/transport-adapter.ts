/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DisconnectReasonCode } from './disconnect_reason.js'
import type { ConnectionState } from './message-transporter.js'
import type { Message, MessageType } from './message.js'

/** Defines methods that must be implemented to send and receive messages using an {@link AdapterMessageTransporter}. */
export interface TransportAdapter {
  getConnectionState(): ConnectionState

  bindOnMessageEvent(handler: (value: Message<MessageType>) => void): () => void

  bindOnConnectedEvent(handler: () => void): () => void

  bindOnErrorEvent(handler: () => void): () => void

  bindOnCloseEvent(handler: (reason?: DisconnectReasonCode) => void): () => void

  disconnect(): void

  send(value: Message<MessageType>): void
}
