import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Query,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { MessagesService } from './messages.service.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { GetMessagesDto } from './dto/get-messages.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  sendMessage(
    @Req() req: { user: { id: string } },
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendMessage(req.user.id, dto);
  }

  @Get(':conversationId')
  findAll(
    @Req() req: { user: { id: string } },
    @Param('conversationId', ParseUUIDPipe)
    conversationId: string,
    @Query() dto: GetMessagesDto,
  ) {
    return this.messagesService.findAll(req.user.id, conversationId, dto);
  }

  @Get(':conversationId/latest')
  findLatestMessage(
    @Req() req: { user: { id: string } },
    @Param('conversationId', ParseUUIDPipe)
    conversationId: string,
  ) {
    return this.messagesService.findLatestMessage(req.user.id, conversationId);
  }
}
