import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import type { AuthenticatedRequest } from './session.guard';
import { expiredSessionCookie, sessionCookie } from './session';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { usuario, token } = await this.authService.login(dto);
    response.setHeader('Set-Cookie', sessionCookie(token));
    return usuario;
  }

  @Post('logout')
  @Public()
  logout(@Res({ passthrough: true }) response: Response) {
    response.setHeader('Set-Cookie', expiredSessionCookie());
    return { success: true };
  }

  @Get('me')
  me(@Req() request: AuthenticatedRequest) {
    return this.authService.findAuthenticatedUser(request.session.sub);
  }
}
