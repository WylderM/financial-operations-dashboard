import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCostCenterDto } from './dto/create-cost-center.dto';

@Injectable()
export class CostCentersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCostCenterDto) {
    const existing = await this.prisma.costCenter.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('Cost center with this code already exists');
    return this.prisma.costCenter.create({ data: dto });
  }

  findAll() {
    return this.prisma.costCenter.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const cc = await this.prisma.costCenter.findUnique({ where: { id } });
    if (!cc) throw new NotFoundException('Cost center not found');
    return cc;
  }

  async update(id: string, dto: Partial<CreateCostCenterDto>) {
    await this.findOne(id);
    return this.prisma.costCenter.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.costCenter.update({ where: { id }, data: { isActive: false } });
  }
}
