import { IsUUID } from 'class-validator';

export class CreateConversationDto {
  @IsUUID('4')
  recipientId: string;
}
