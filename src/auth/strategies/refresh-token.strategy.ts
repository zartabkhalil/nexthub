import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import * as bcrypt from 'bcryptjs';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from 'src/user/user.service';
import { AuthenticatedUser } from '../types/authenticated-user.type';
import { RefreshTokenPayload } from '../types/refresh-token.type';
type RefreshTokenRequest = Request & {
  body: {
    refreshToken: string;
  };
};

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'refresh-token',
) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      secretOrKey: configService.getOrThrow<string>('jwt.refreshSecret'),
      passReqToCallback: true,
    });
  }
  async validate(
    request: RefreshTokenRequest,
    payload: RefreshTokenPayload,
  ): Promise<AuthenticatedUser> {
    const token = request.body.refreshToken;
    const user = await this.userService.findById(payload.sub);
    console.log('toke is', user);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenMatches = await bcrypt.compare(token, user.refreshToken);

    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
