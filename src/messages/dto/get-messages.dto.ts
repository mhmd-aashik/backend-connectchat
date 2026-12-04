import { Type } from 'class-transformer';

import { IsOptional, IsInt, Min, Max, IsUUID } from 'class-validator';

export class GetMessagesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @IsUUID('4')
  cursor?: string;
}
