import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsIn,
  IsOptional,
  MaxLength,
} from 'class-validator';

import type { MessageType } from '../repositories/messages.repository.js';

export class SendMessageDto {
  @IsUUID('4')
  conversationId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  content: string;

  @IsOptional()
  @IsIn(['TEXT', 'GIF', 'IMAGE'])
  type?: MessageType;
}
