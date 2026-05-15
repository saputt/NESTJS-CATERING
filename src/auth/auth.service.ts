import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthRepository } from './auth.repository';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { hashing } from './utils/hash.util';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private repo: AuthRepository,
    private jwt: JwtService,
  ) {}

  async signToken(userId: string, email: string, role: string) {
    const payload = { id: userId, email, role };

    const token = await this.jwt.signAsync(payload, {
      secret: process.env.SECRET_JWT,
      expiresIn: '7d',
    });

    return token;
  }

  async login(data: LoginDto) {
    const isUserExist = await this.repo.findUserByEmail(data.email);

    if (!isUserExist) throw new UnauthorizedException('Invalid credential');

    const isPasswordCorrect = await hashing.compare(
      data.password,
      isUserExist.password,
    );

    if (!isPasswordCorrect) throw new ForbiddenException('Wrong password');

    const token = await this.signToken(
      isUserExist.id,
      isUserExist.email,
      isUserExist.role,
    );

    return {
      user: {
        id: isUserExist.id,
        username: isUserExist.username,
        email: isUserExist.email,
        role: isUserExist.role,
      },
      token,
    };
  }

  async register(data: RegisterDto) {
    const isUserAlreadyExist = await this.repo.findUserByEmail(data.email);

    if (isUserAlreadyExist)
      throw new ConflictException(
        `User with email : ${data.email} already exist`,
      );

    const newUser = {
      username: data.username,
      email: data.email,
      password: await hashing.hash(data.password),
    };

    return this.repo.createUser(newUser);
  }
}
