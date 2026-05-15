import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Email yang sudah terdaftar',
    example: 'example@gmail.com',
  })
  @IsEmail()
  @MinLength(5, { message: 'Minimal length username is 5' })
  email: string;

  @ApiProperty({
    description: 'Password yang sesuai dengan akun yang ingin dimasukkan',
    example: 'password',
  })
  @IsString()
  password: string;
}
