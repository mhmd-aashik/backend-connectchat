import {
 Controller,
 Get,
 Req,
 UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
 constructor(
   private readonly usersService: UsersService,
 ) {}

 @Get()
 findAll(@Req() req: { user: { id: string } }) {
   return this.usersService.findAll(req.user.id);
 }
}