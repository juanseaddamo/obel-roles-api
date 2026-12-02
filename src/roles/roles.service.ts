import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

/**
 * Lógica de negocio de los roles. El controller recibe el pedido HTTP
 * y le delega acá el trabajo; este service habla con la base vía Prisma.
 */
@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoleDto): Promise<Role> {
    await this.ensureNameIsAvailable(dto.name);
    return this.prisma.role.create({ data: dto });
  }

  findAll(): Promise<Role[]> {
    return this.prisma.role.findMany({ orderBy: { id: 'asc' } });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) {
      throw new NotFoundException(`No existe un rol con id ${id}`);
    }
    return role;
  }

  async update(id: number, dto: UpdateRoleDto): Promise<Role> {
    await this.findOne(id); // si no existe, corta acá con un 404
    if (dto.name !== undefined) {
      await this.ensureNameIsAvailable(dto.name, id);
    }
    return this.prisma.role.update({ where: { id }, data: dto });
  }

  /**
   * 409 si ya hay otro rol con ese nombre. Al editar se ignora el propio rol
   * (excludeId), así se puede guardar un rol sin cambiarle el nombre.
   */
  private async ensureNameIsAvailable(
    name: string,
    excludeId?: number,
  ): Promise<void> {
    const existing = await this.prisma.role.findUnique({ where: { name } });
    if (existing && existing.id !== excludeId) {
      throw new ConflictException(`Ya existe un rol con el nombre "${name}"`);
    }
  }
}
