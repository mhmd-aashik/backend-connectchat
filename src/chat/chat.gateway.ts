import { Logger } from '@nestjs/common';

import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';

import { Namespace, Socket } from 'socket.io';

import { SocketAuthMiddleware } from './middleware/socket-auth.middleware.js';

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: '*',
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server: Namespace;

  constructor(private readonly socketAuth: SocketAuthMiddleware) {}

  afterInit(server: Namespace) {
    server.use((socket, next) => {
      void this.socketAuth.authenticate(socket, next);
    });

    this.logger.log('Chat Gateway initialized');
  }

  async handleConnection(client: Socket) {
    const user = client.data.user;

    // Disconnect when the access token expires
    const remaining = client.data.expiresAt - Date.now();

    if (remaining <= 0) {
      client.disconnect(true);
      return;
    }

    const timer = setTimeout(() => {
      client.disconnect(true);
    }, remaining);

    client.once('disconnect', () => {
      clearTimeout(timer);
    });

    // Join private user room
    await client.join(`user:${user.id}`);

    this.logger.log(`Authenticated: ${user.username} | ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(
      `Disconnected: ${client.data.user?.username} | ${client.id}`,
    );
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket, @MessageBody() data: unknown) {
    return {
      event: 'pong',
      data: {
        user: client.data.user,
        socketId: client.id,
        message: data,
        timestamp: new Date().toISOString(),
      },
    };
  }
}
