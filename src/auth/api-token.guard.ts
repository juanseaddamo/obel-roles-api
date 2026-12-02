import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { timingSafeEqual } from 'node:crypto';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from './public.decorator';

/**
 * El "patovica" de la API: antes de cada pedido revisa que venga el header
 * `Authorization: Bearer <token>` con el token correcto (variable API_TOKEN).
 * Si falta o no coincide, responde 401.
 */
@Injectable()
export class ApiTokenGuard implements CanActivate {
  private readonly expectedToken: Buffer;

  constructor(
    private readonly reflector: Reflector,
    config: ConfigService,
  ) {
    // getOrThrow: si no está configurado API_TOKEN, la app no arranca.
    this.expectedToken = Buffer.from(config.getOrThrow<string>('API_TOKEN'));
  }

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException(
        'Falta el header Authorization: Bearer <token>',
      );
    }
    if (!this.isValid(token)) {
      throw new UnauthorizedException('Token inválido');
    }
    return true;
  }

  private extractBearerToken(request: Request): string | undefined {
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    return scheme?.toLowerCase() === 'bearer' && token ? token : undefined;
  }

  /**
   * Compara en "tiempo constante": tarda lo mismo acierte o no, así un atacante
   * no puede adivinar el token midiendo cuánto tarda la respuesta.
   */
  private isValid(token: string): boolean {
    const received = Buffer.from(token);
    return (
      received.length === this.expectedToken.length &&
      timingSafeEqual(received, this.expectedToken)
    );
  }
}
