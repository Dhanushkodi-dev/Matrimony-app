import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from './messages.service.js';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Handle connection & authenticate user from JWT token
   */
  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '') ||
        client.handshake.query?.token;

      if (token && typeof token === 'string') {
        const decoded = this.jwtService.verify(token);
        const userId = decoded.sub || decoded.id;
        if (userId) {
          client.data.userId = userId;
          // Join user's individual room for direct notifications
          client.join(`user_${userId}`);
        }
      }
    } catch {
      // Allow unauthenticated connection but operations will require authentication
    }
  }

  handleDisconnect(client: Socket) {
    // Clean up if needed
  }

  /**
   * Client joins conversation room for a match
   */
  @SubscribeMessage('joinMatch')
  handleJoinMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { matchId: string },
  ) {
    if (data?.matchId) {
      client.join(`match_${data.matchId}`);
      return { status: 'joined', matchId: data.matchId };
    }
  }

  /**
   * Client leaves conversation room
   */
  @SubscribeMessage('leaveMatch')
  handleLeaveMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { matchId: string },
  ) {
    if (data?.matchId) {
      client.leave(`match_${data.matchId}`);
      return { status: 'left', matchId: data.matchId };
    }
  }

  /**
   * Client sends message via WebSocket:
   * 1. Persists directly into MongoDB via messagesService
   * 2. Emits new message in real-time to match room and receiver user room
   */
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { matchId: string; content: string; senderId?: string },
  ) {
    try {
      const senderId = client.data.userId || payload.senderId;
      if (!senderId) {
        return { error: 'Unauthorized: Missing sender authentication' };
      }

      // Persist to MongoDB
      const savedMessage = await this.messagesService.sendMessage(
        senderId,
        payload.matchId,
        payload.content,
      );

      const messagePayload = {
        _id: savedMessage._id.toString(),
        matchId: savedMessage.matchId.toString(),
        senderId: savedMessage.senderId.toString(),
        receiverId: savedMessage.receiverId.toString(),
        content: savedMessage.content,
        type: savedMessage.type,
        isRead: savedMessage.isRead,
        createdAt: savedMessage.createdAt,
      };

      // Broadcast to room
      this.server.to(`match_${payload.matchId}`).emit('newMessage', messagePayload);

      // Also emit to receiver's personal user room in case they are outside the chat view
      this.server.to(`user_${savedMessage.receiverId.toString()}`).emit('directMessage', messagePayload);

      return { status: 'sent', message: messagePayload };
    } catch (err: any) {
      return { error: err.message || 'Failed to send message' };
    }
  }

  /**
   * Client marks match messages as read
   */
  @SubscribeMessage('markRead')
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { matchId: string; userId?: string },
  ) {
    try {
      const userId = client.data.userId || payload.userId;
      if (!userId) return;

      await this.messagesService.markMessagesAsRead(userId, payload.matchId);

      // Notify match participants of read receipt
      this.server.to(`match_${payload.matchId}`).emit('messagesRead', {
        matchId: payload.matchId,
        readerId: userId,
        readAt: new Date(),
      });
    } catch {
      // Non-blocking
    }
  }

  /**
   * Typing indicator
   */
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { matchId: string; isTyping: boolean },
  ) {
    const userId = client.data.userId;
    client.to(`match_${payload.matchId}`).emit('userTyping', {
      matchId: payload.matchId,
      userId,
      isTyping: payload.isTyping,
    });
  }
}
