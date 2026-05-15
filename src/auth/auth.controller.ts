import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Masuk kedalam akun yang sudah ada',
    description: 'API ini digunakan untuk masuk kedalam akun yang sudah dibuat',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login berhasil',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Login successfully' },
      },
    },
  })
  async login(@Body() data: LoginDto) {
    const loginData = await this.service.login(data);
    return {
      message: 'Login successfully',
      data: loginData,
    };
  }

  @Post('register')
  async register(@Body() data: RegisterDto) {
    const registerData = await this.service.register(data);
    return {
      message: 'Register successfully',
      data: {
        user: {
          username: data.username,
          email: data.email,
        },
      },
    };
  }
}
