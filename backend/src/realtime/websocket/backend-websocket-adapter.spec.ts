/*
 * SPDX-FileCopyrightText: 2025 The HedgeDoc developers (see AUTHORS file)
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  ConnectionState,
  DisconnectReason,
  DisconnectReasonCode,
  Message,
  MessageType,
} from '@hedgedoc/commons';
import { Mock } from 'ts-mockery';
import WebSocket, { CloseEvent, ErrorEvent, Event, MessageEvent } from 'ws';

import { BackendWebsocketAdapter } from './backend-websocket-adapter';

describe('Backend websocket adapter', () => {
  let sut: BackendWebsocketAdapter;
  let mockedSocket: WebSocket;

  function mockSocket(readyState: 0 | 1 | 2 | 3 = 0) {
    mockedSocket = Mock.of<WebSocket>({
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      close: jest.fn(),
      send: jest.fn(),
      readyState: readyState,
    });
    sut = new BackendWebsocketAdapter(mockedSocket);
  }

  beforeEach(() => {
    mockSocket(0);
  });

  it('can bind and unbind the close event', () => {
    const handler = jest.fn((reason?: DisconnectReasonCode) =>
      console.log(DisconnectReason[reason ?? DisconnectReasonCode.INTERNAL_ERROR]),
    );

    let modifiedHandler:
      | ((event: CloseEvent | Event | ErrorEvent | MessageEvent) => void)
      | {
          handleEvent(event: CloseEvent | Event | ErrorEvent | MessageEvent): void;
        } = jest.fn();
    jest.spyOn(mockedSocket, 'addEventListener').mockImplementation((event, handler_) => {
      modifiedHandler = handler_;
    });

    const unbind = sut.bindOnCloseEvent(handler);

    modifiedHandler(Mock.of<CloseEvent>({ code: DisconnectReasonCode.USER_NOT_PERMITTED }));
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(DisconnectReasonCode.USER_NOT_PERMITTED);

    unbind();

    expect(mockedSocket.removeEventListener).toHaveBeenCalled();
  });

  it('can bind and unbind the connect event', () => {
    const handler = jest.fn();
    const unbind = sut.bindOnConnectedEvent(handler);
    expect(mockedSocket.addEventListener).toHaveBeenCalledWith('open', handler);
    unbind();
    expect(mockedSocket.removeEventListener).toHaveBeenCalledWith('open', handler);
  });

  it('can bind and unbind the error event', () => {
    const handler = jest.fn();
    const unbind = sut.bindOnErrorEvent(handler);
    expect(mockedSocket.addEventListener).toHaveBeenCalledWith('error', handler);
    unbind();
    expect(mockedSocket.removeEventListener).toHaveBeenCalledWith('error', handler);
  });

  it('can bind, unbind and translate the message event', () => {
    const handler = jest.fn();

    let modifiedHandler:
      | ((event: CloseEvent | Event | ErrorEvent | MessageEvent) => void)
      | {
          handleEvent(event: CloseEvent | Event | ErrorEvent | MessageEvent): void;
        } = jest.fn();
    jest.spyOn(mockedSocket, 'addEventListener').mockImplementation((event, handler_) => {
      modifiedHandler = handler_;
    });

    const unbind = sut.bindOnMessageEvent(handler);

    modifiedHandler(Mock.of<MessageEvent>({ data: new ArrayBuffer(0) }));
    expect(handler).toHaveBeenCalledTimes(0);

    modifiedHandler(Mock.of<MessageEvent>({ data: '{ "type": "READY" }' }));
    expect(handler).toHaveBeenCalledWith({ type: 'READY' });

    expect(mockedSocket.addEventListener).toHaveBeenCalledWith('message', modifiedHandler);
    unbind();
    expect(mockedSocket.removeEventListener).toHaveBeenCalledWith('message', modifiedHandler);
  });

  it('closes the socket instead of throwing if a message cannot be processed', () => {
    const handler = jest.fn((message: Message<MessageType>) => {
      if (message.type === MessageType.NOTE_CONTENT_UPDATE) {
        throw new Error('Unexpected end of array');
      }
    });

    let modifiedHandler:
      | ((event: CloseEvent | Event | ErrorEvent | MessageEvent) => void)
      | {
          handleEvent(event: CloseEvent | Event | ErrorEvent | MessageEvent): void;
        } = jest.fn();
    jest.spyOn(mockedSocket, 'addEventListener').mockImplementation((event, handler_) => {
      modifiedHandler = handler_;
    });

    sut.bindOnMessageEvent(handler);
    const onMessage = modifiedHandler;

    expect(() => onMessage(Mock.of<MessageEvent>({ data: 'not json' }))).not.toThrow();
    expect(handler).toHaveBeenCalledTimes(0);
    expect(mockedSocket.close).toHaveBeenCalledTimes(1);
    expect(mockedSocket.close).toHaveBeenLastCalledWith(
      DisconnectReasonCode.INTERNAL_ERROR,
      DisconnectReason[DisconnectReasonCode.INTERNAL_ERROR],
    );

    expect(() =>
      onMessage(Mock.of<MessageEvent>({ data: '{"type":"NOTE_CONTENT_UPDATE","payload":[255]}' })),
    ).not.toThrow();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(mockedSocket.close).toHaveBeenCalledTimes(2);
  });

  it('can disconnect the socket', () => {
    sut.disconnect();
    expect(mockedSocket.close).toHaveBeenCalled();
  });

  it('can send messages', () => {
    const value: Message<MessageType> = { type: MessageType.READY_REQUEST };
    sut.send(value);
    expect(mockedSocket.send).toHaveBeenCalledWith('{"type":"READY_REQUEST"}');
  });

  it('can read the connection state when open', () => {
    mockSocket(WebSocket.OPEN);
    expect(sut.getConnectionState()).toBe(ConnectionState.CONNECTED);
  });

  it('can read the connection state when connecting', () => {
    mockSocket(WebSocket.CONNECTING);
    expect(sut.getConnectionState()).toBe(ConnectionState.CONNECTING);
  });

  it('can read the connection state when closing', () => {
    mockSocket(WebSocket.CLOSING);
    expect(sut.getConnectionState()).toBe(ConnectionState.DISCONNECTED);
  });

  it('can read the connection state when closed', () => {
    mockSocket(WebSocket.CLOSED);
    expect(sut.getConnectionState()).toBe(ConnectionState.DISCONNECTED);
  });
});
