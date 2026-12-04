import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ConversationsService } from './conversations.service.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  create(
    @Req() req: { user: { id: string } },
    @Body() dto: CreateConversationDto,
  ) {
    return this.conversationsService.createPrivateConversation(
      req.user.id,
      dto.recipientId,
    );
  }

  @Get()
  findAll(@Req() req: { user: { id: string } }) {
    return this.conversationsService.findAll(req.user.id);
  }

  @Get(':id/members')
  findMembers(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: { user: { id: string } },
  ) {
    return this.conversationsService.findMembers(id, req.user.id);
  }
}
