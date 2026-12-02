import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { AllExceptionsFilter, ErrorResponse } from './http-exception.filter';

/**
 * Tests unitarios del filtro de errores: le pasamos distintos errores y
 * revisamos qué código y qué cuerpo responde.
 */
describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();
  let status: jest.Mock;
  let json: jest.Mock<void, [ErrorResponse]>;
  let host: ArgumentsHost;

  beforeEach(() => {
    json = jest.fn<void, [ErrorResponse]>();
    status = jest.fn().mockReturnValue({ json });
    host = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/roles' }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  const sentBody = (): ErrorResponse => json.mock.calls[0][0];

  it('respeta el código y el mensaje de los errores de Nest', () => {
    filter.catch(new NotFoundException('No existe un rol con id 9'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(sentBody()).toMatchObject({
      statusCode: 404,
      error: 'Not Found',
      message: 'No existe un rol con id 9',
      path: '/roles',
    });
  });

  it('traduce el error de valor duplicado de Prisma (P2002) a 409', () => {
    const error = new Prisma.PrismaClientKnownRequestError('duplicado', {
      code: 'P2002',
      clientVersion: 'test',
    });

    filter.catch(error, host);

    expect(status).toHaveBeenCalledWith(409);
    expect(sentBody().error).toBe('Conflict');
  });

  it('responde 500 genérico ante un error inesperado, sin detalles internos', () => {
    filter.catch(new Error('se rompió la base'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(sentBody().message).toBe('Error interno del servidor');
  });
});
