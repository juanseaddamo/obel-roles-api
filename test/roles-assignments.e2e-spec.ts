import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { E2E_API_TOKEN } from './e2e-env';

/**
 * Tests e2e ("de punta a punta"): levantamos la app ENTERA (con base de datos
 * real de test, validaciones, guard y filtro de errores) y le hacemos pedidos
 * HTTP con Supertest, como lo haría un cliente de verdad.
 */
describe('Roles y asignaciones (e2e)', () => {
  let app: INestApplication<App>;
  const auth = { Authorization: `Bearer ${E2E_API_TOKEN}` };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const api = () => request(app.getHttpServer());

  describe('Autenticación', () => {
    it('401 si falta el token', async () => {
      const res = await api().get('/roles').expect(401);
      expect(res.body).toMatchObject({
        statusCode: 401,
        error: 'Unauthorized',
        path: '/roles',
      });
    });

    it('401 si el token es incorrecto', async () => {
      await api().get('/roles').set('Authorization', 'Bearer otro').expect(401);
    });

    it('/health es público', async () => {
      await api().get('/health').expect(200);
    });
  });

  describe('Flujo completo', () => {
    let roleId: number;

    it('crea un rol (201)', async () => {
      const res = await api()
        .post('/roles')
        .set(auth)
        .send({
          name: '  Admin  ',
          description: 'Acceso total',
          type: 'system',
          scope: 'global',
        })
        .expect(201);

      const body = res.body as { id: number; name: string };
      expect(typeof body.id).toBe('number');
      expect(body).toMatchObject({
        name: 'Admin', // sin los espacios
        description: 'Acceso total',
      });
      roleId = body.id;
    });

    it('400 si falta name', async () => {
      const res = await api().post('/roles').set(auth).send({}).expect(400);
      expect(res.body).toMatchObject({ message: ['name es obligatorio'] });
    });

    it('400 si llega un campo desconocido', async () => {
      await api()
        .post('/roles')
        .set(auth)
        .send({ name: 'X', foo: 1 })
        .expect(400);
    });

    it('409 si el nombre ya existe', async () => {
      await api().post('/roles').set(auth).send({ name: 'Admin' }).expect(409);
    });

    it('lista y obtiene el rol', async () => {
      const list = await api().get('/roles').set(auth).expect(200);
      expect(list.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'Admin' })]),
      );

      await api().get(`/roles/${roleId}`).set(auth).expect(200);
    });

    it('404 si el rol no existe y 400 si el id no es numérico', async () => {
      await api().get('/roles/9999').set(auth).expect(404);
      await api().get('/roles/abc').set(auth).expect(400);
    });

    it('edita el rol (PATCH)', async () => {
      const res = await api()
        .patch(`/roles/${roleId}`)
        .set(auth)
        .send({ description: 'Acceso total al sistema', scope: null })
        .expect(200);

      expect(res.body).toMatchObject({
        name: 'Admin',
        description: 'Acceso total al sistema',
        scope: null,
      });
    });

    it('lista los usuarios precargados', async () => {
      const res = await api().get('/users').set(auth).expect(200);
      expect(res.body).toHaveLength(5);
    });

    it('asigna el rol a un usuario (201)', async () => {
      const res = await api()
        .post(`/users/1/roles/${roleId}`)
        .set(auth)
        .expect(201);
      expect(res.body).toEqual([expect.objectContaining({ id: roleId })]);
    });

    it('409 si se asigna dos veces', async () => {
      await api().post(`/users/1/roles/${roleId}`).set(auth).expect(409);
    });

    it('404 si el usuario o el rol no existen', async () => {
      await api().post(`/users/999/roles/${roleId}`).set(auth).expect(404);
      await api().post('/users/1/roles/9999').set(auth).expect(404);
    });

    it('lista los roles del usuario', async () => {
      const res = await api().get('/users/1/roles').set(auth).expect(200);
      expect(res.body).toEqual([expect.objectContaining({ name: 'Admin' })]);
    });

    it('quita el rol (204) y después ya no lo tiene', async () => {
      await api().delete(`/users/1/roles/${roleId}`).set(auth).expect(204);

      const res = await api().get('/users/1/roles').set(auth).expect(200);
      expect(res.body).toEqual([]);
    });

    it('404 si se quita un rol que no tiene', async () => {
      await api().delete(`/users/1/roles/${roleId}`).set(auth).expect(404);
    });
  });
});
