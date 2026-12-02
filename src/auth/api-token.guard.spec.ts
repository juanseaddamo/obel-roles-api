import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ApiTokenGuard } from './api-token.guard';

/**
 * Tests unitarios del guard: armamos a mano un "pedido" falso con el header
 * que queremos probar y vemos si el guard lo deja pasar o no.
 */
describe('ApiTokenGuard', () => {
  const config = {
    getOrThrow: () => 'secreto123',
  } as unknown as ConfigService;
  let reflector: Reflector;
  let guard: ApiTokenGuard;

  const contextWith = (authorization?: string): ExecutionContext =>
    ({
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({ headers: { authorization } }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    guard = new ApiTokenGuard(reflector, config);
  });

  it('deja pasar con el token correcto', () => {
    expect(guard.canActivate(contextWith('Bearer secreto123'))).toBe(true);
  });

  it('rechaza si falta el header', () => {
    expect(() => guard.canActivate(contextWith())).toThrow(
      UnauthorizedException,
    );
  });

  it('rechaza si el token es incorrecto', () => {
    expect(() => guard.canActivate(contextWith('Bearer otro'))).toThrow(
      'Token inválido',
    );
  });

  it('rechaza si no usa el esquema Bearer', () => {
    expect(() => guard.canActivate(contextWith('Basic secreto123'))).toThrow(
      UnauthorizedException,
    );
  });

  it('deja pasar las rutas @Public() sin token', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    expect(guard.canActivate(contextWith())).toBe(true);
  });
});
