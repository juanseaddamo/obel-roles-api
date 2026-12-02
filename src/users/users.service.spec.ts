import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role, User } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RolesService } from '../roles/roles.service';
import { UsersService } from './users.service';

/**
 * Tests unitarios de UsersService. PrismaService y RolesService se reemplazan
 * por dobles (mocks), así probamos solo la lógica de asignar y quitar roles.
 */
describe('UsersService', () => {
  let service: UsersService;
  const prisma = {
    user: { findMany: jest.fn(), findUnique: jest.fn() },
    userRole: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  };
  const rolesService = { findOne: jest.fn() };

  const ana: User = {
    id: 1,
    name: 'Ana García',
    email: 'ana.garcia@example.com',
    createdAt: new Date(),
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
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
        { provide: RolesService, useValue: rolesService },
      ],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  describe('assignRole', () => {
    it('asigna el rol y devuelve los roles del usuario', async () => {
      prisma.user.findUnique.mockResolvedValue(ana);
      rolesService.findOne.mockResolvedValue(admin);
      prisma.userRole.findUnique.mockResolvedValue(null); // no lo tenía
      prisma.userRole.findMany.mockResolvedValue([{ role: admin }]);

      await expect(service.assignRole(1, 1)).resolves.toEqual([admin]);
      expect(prisma.userRole.create).toHaveBeenCalledWith({
        data: { userId: 1, roleId: 1 },
      });
    });

    it('lanza 404 si el usuario no existe', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.assignRole(99, 1)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.userRole.create).not.toHaveBeenCalled();
    });

    it('lanza 404 si el rol no existe', async () => {
      prisma.user.findUnique.mockResolvedValue(ana);
      rolesService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.assignRole(1, 99)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.userRole.create).not.toHaveBeenCalled();
    });

    it('lanza 409 si el usuario ya tiene el rol', async () => {
      prisma.user.findUnique.mockResolvedValue(ana);
      rolesService.findOne.mockResolvedValue(admin);
      prisma.userRole.findUnique.mockResolvedValue({ userId: 1, roleId: 1 });

      await expect(service.assignRole(1, 1)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(prisma.userRole.create).not.toHaveBeenCalled();
    });
  });

  describe('removeRole', () => {
    it('quita el rol si estaba asignado', async () => {
      prisma.user.findUnique.mockResolvedValue(ana);
      rolesService.findOne.mockResolvedValue(admin);
      prisma.userRole.findUnique.mockResolvedValue({ userId: 1, roleId: 1 });

      await expect(service.removeRole(1, 1)).resolves.toBeUndefined();
      expect(prisma.userRole.delete).toHaveBeenCalledWith({
        where: { userId_roleId: { userId: 1, roleId: 1 } },
      });
    });

    it('lanza 404 si el usuario no tenía ese rol', async () => {
      prisma.user.findUnique.mockResolvedValue(ana);
      rolesService.findOne.mockResolvedValue(admin);
      prisma.userRole.findUnique.mockResolvedValue(null);

      await expect(service.removeRole(1, 1)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.userRole.delete).not.toHaveBeenCalled();
    });
  });

  describe('findRoles', () => {
    it('lanza 404 si el usuario no existe', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findRoles(99)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
