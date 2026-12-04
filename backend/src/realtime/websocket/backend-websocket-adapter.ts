/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  ConnectionState,
  DisconnectReason,
  DisconnectReasonCode,
  Message,
  MessageType,
} from '@hedgedoc/commons';
import type { TransportAdapter } from '@hedgedoc/commons';
import { Logger } from '@nestjs/common';
import WebSocket, { CloseEvent, MessageEvent } from 'ws';

/**
 * Implements a transport adapter that communicates using a nodejs socket.
 */
export class BackendWebsocketAdapter implements TransportAdapter {
  private readonly logger = new Logger(BackendWebsocketAdapter.name);

  constructor(private socket: WebSocket) {}

  bindOnCloseEvent(handler: (reason?: DisconnectReasonCode) => void): () => void {
    function callback(event: CloseEvent): void {
      handler(event.code);
    }
    this.socket.addEventListener('close', callback);
    return () => {
      this.socket.removeEventListener('close', callback);
    };
  }

  bindOnConnectedEvent(handler: () => void): () => void {
    this.socket.addEventListener('open', handler);
    return () => {
      this.socket.removeEventListener('open', handler);
    };
  }

  bindOnErrorEvent(handler: () => void): () => void {
    this.socket.addEventListener('error', handler);
    return () => {
      this.socket.removeEventListener('error', handler);
    };
  }

  bindOnMessageEvent(handler: (value: Message<MessageType>) => void): () => void {
    const adjustedHandler = (message: MessageEvent): void => {
      if (typeof message.data !== 'string') {
        return;
      }

      try {
        handler(JSON.parse(message.data) as Message<MessageType>);
      } catch (error: unknown) {
        this.logger.error(
          `Error while processing realtime message: ${(error as Error).message}`,
          (error as Error).stack,
        );
        this.socket.close(
          DisconnectReasonCode.INTERNAL_ERROR,
          DisconnectReason[DisconnectReasonCode.INTERNAL_ERROR],
        );
      }
    };

    this.socket.addEventListener('message', adjustedHandler);
    return () => {
      this.socket.removeEventListener('message', adjustedHandler);
    };
  }

  disconnect(): void {
    this.socket.close();
  }

  getConnectionState(): ConnectionState {
    if (this.socket.readyState === WebSocket.OPEN) {
      return ConnectionState.CONNECTED;
    } else if (this.socket.readyState === WebSocket.CONNECTING) {
      return ConnectionState.CONNECTING;
    } else {
      return ConnectionState.DISCONNECTED;
    }
  }

  send(value: Message<MessageType>): void {
    this.socket.send(JSON.stringify(value));
  }
}
