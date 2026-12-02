import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role, User } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RolesService } from '../roles/roles.service';

/**
 * Usuarios (precargados por el seed) y la asignación de roles.
 */
@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rolesService: RolesService,
  ) {}

  findAll(): Promise<User[]> {
    return this.prisma.user.findMany({ orderBy: { id: 'asc' } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`No existe un usuario con id ${id}`);
    }
    return user;
  }

  async findRoles(userId: number): Promise<Role[]> {
    await this.findOne(userId); // 404 si el usuario no existe

    const assignments = await this.prisma.userRole.findMany({
      where: { userId },
      include: { role: true },
      orderBy: { roleId: 'asc' },
    });
    return assignments.map((assignment) => assignment.role);
  }

  async assignRole(userId: number, roleId: number): Promise<Role[]> {
    await this.findOne(userId); // 404 si el usuario no existe
    await this.rolesService.findOne(roleId); // 404 si el rol no existe

    const existing = await this.findAssignment(userId, roleId);
    if (existing) {
      throw new ConflictException(
        `El usuario ${userId} ya tiene asignado el rol ${roleId}`,
      );
    }

    await this.prisma.userRole.create({ data: { userId, roleId } });
    return this.findRoles(userId);
  }

  async removeRole(userId: number, roleId: number): Promise<void> {
    await this.findOne(userId);
    await this.rolesService.findOne(roleId);

    const existing = await this.findAssignment(userId, roleId);
    if (!existing) {
      throw new NotFoundException(
        `El usuario ${userId} no tiene asignado el rol ${roleId}`,
      );
    }

    await this.prisma.userRole.delete({
      where: { userId_roleId: { userId, roleId } },
    });
  }

  private findAssignment(userId: number, roleId: number) {
    return this.prisma.userRole.findUnique({
      where: { userId_roleId: { userId, roleId } },
    });
  }
}
