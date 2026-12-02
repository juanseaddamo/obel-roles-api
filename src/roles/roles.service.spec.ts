import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RolesService } from './roles.service';

/**
 * Tests unitarios: probamos RolesService SOLO, sin base de datos.
 * PrismaService se reemplaza por un "doble" (mock) con funciones falsas
 * a las que les decimos qué devolver en cada caso.
 */
describe('RolesService', () => {
  let service: RolesService;
  const prisma = {
    role: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  const admin: Role = {
    id: 1,
    name: 'Admin',
    description: null,
    type: null,
    scope: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [RolesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(RolesService);
  });

  describe('create', () => {
    it('crea el rol si el nombre está libre', async () => {
      prisma.role.findUnique.mockResolvedValue(null);
      prisma.role.create.mockResolvedValue(admin);

      await expect(service.create({ name: 'Admin' })).resolves.toEqual(admin);
      expect(prisma.role.create).toHaveBeenCalledWith({
        data: { name: 'Admin' },
      });
    });

    it('lanza 409 si ya existe un rol con ese nombre', async () => {
      prisma.role.findUnique.mockResolvedValue(admin);

      await expect(service.create({ name: 'Admin' })).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.role.create).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('devuelve el rol si existe', async () => {
      prisma.role.findUnique.mockResolvedValue(admin);

      await expect(service.findOne(1)).resolves.toEqual(admin);
    });

    it('lanza 404 si no existe', async () => {
      prisma.role.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('lanza 404 si el rol no existe', async () => {
      prisma.role.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { description: 'x' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.role.update).not.toHaveBeenCalled();
    });

    it('lanza 409 si el nuevo nombre lo usa otro rol', async () => {
      const editor = { ...admin, id: 2, name: 'Editor' };
      prisma.role.findUnique
        .mockResolvedValueOnce(admin) // findOne(1): el rol existe
        .mockResolvedValueOnce(editor); // ¿alguien se llama "Editor"? sí, el 2

      await expect(
        service.update(1, { name: 'Editor' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('permite guardar el rol con su mismo nombre', async () => {
      prisma.role.findUnique
        .mockResolvedValueOnce(admin) // findOne(1)
        .mockResolvedValueOnce(admin); // el nombre "Admin" es del propio rol 1
      prisma.role.update.mockResolvedValue({ ...admin, description: 'Todo' });

      await expect(
        service.update(1, { name: 'Admin', description: 'Todo' }),
      ).resolves.toMatchObject({ description: 'Todo' });
    });
  });
});
