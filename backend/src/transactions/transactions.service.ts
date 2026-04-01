import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { TransactionStatus, TransactionType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { FilterTransactionDto } from './dto/filter-transaction.dto';
import { paginate } from '../common/dto/pagination.dto';

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTransactionDto, userId: string) {
    // Validate account exists
    const account = await this.prisma.account.findUnique({ where: { id: dto.accountId } });
    if (!account || !account.isActive) {
      throw new BadRequestException('Account not found or inactive');
    }

    // Validate category exists and matches type
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category || !category.isActive) {
      throw new BadRequestException('Category not found or inactive');
    }
    if (category.type !== dto.type) {
      throw new BadRequestException(`Category type mismatch: expected ${dto.type}`);
    }

    const transaction = await this.prisma.transaction.create({
      data: {
        description: dto.description,
        amount: dto.amount,
        type: dto.type,
        status: dto.status || TransactionStatus.PENDING,
        dueDate: new Date(dto.dueDate),
        paidAt: dto.paidAt ? new Date(dto.paidAt) : null,
        notes: dto.notes,
        userId,
        accountId: dto.accountId,
        categoryId: dto.categoryId,
        costCenterId: dto.costCenterId,
      },
      include: {
        account: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, color: true } },
        costCenter: { select: { id: true, name: true, code: true } },
        user: { select: { id: true, name: true } },
      },
    });

    this.logger.log(`Transaction created: ${transaction.id} by user ${userId}`);
    return transaction;
  }

  async findAll(filters: FilterTransactionDto) {
    const { page = 1, limit = 20, type, status, startDate, endDate, categoryId, costCenterId, search } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.TransactionWhereInput = {
      ...(type && { type }),
      ...(status && { status }),
      ...(categoryId && { categoryId }),
      ...(costCenterId && { costCenterId }),
      ...(search && {
        description: { contains: search, mode: 'insensitive' },
      }),
      ...(startDate || endDate
        ? {
            dueDate: {
              ...(startDate && { gte: new Date(startDate) }),
              ...(endDate && { lte: new Date(endDate) }),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { dueDate: 'desc' },
        include: {
          account: { select: { id: true, name: true } },
          category: { select: { id: true, name: true, color: true } },
          costCenter: { select: { id: true, name: true, code: true } },
          user: { select: { id: true, name: true } },
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async findOne(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        account: true,
        category: true,
        costCenter: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!transaction) throw new NotFoundException('Transaction not found');
    return transaction;
  }

  async updateStatus(id: string, status: TransactionStatus, userId: string) {
    const transaction = await this.findOne(id);

    // Business rules for status transitions
    const allowedTransitions: Record<TransactionStatus, TransactionStatus[]> = {
      PENDING: [TransactionStatus.PAID, TransactionStatus.CANCELLED],
      PAID: [],
      OVERDUE: [TransactionStatus.PAID, TransactionStatus.CANCELLED],
      CANCELLED: [],
    };

    if (!allowedTransitions[transaction.status].includes(status)) {
      throw new BadRequestException(
        `Cannot transition from ${transaction.status} to ${status}`,
      );
    }

    const updated = await this.prisma.transaction.update({
      where: { id },
      data: {
        status,
        paidAt: status === TransactionStatus.PAID ? new Date() : transaction.paidAt,
      },
    });

    this.logger.log(`Transaction ${id} status updated to ${status} by user ${userId}`);
    return updated;
  }

  async remove(id: string, userId: string) {
    const transaction = await this.findOne(id);

    if (transaction.status === TransactionStatus.PAID) {
      throw new BadRequestException('Cannot delete a paid transaction');
    }

    await this.prisma.transaction.delete({ where: { id } });
    this.logger.log(`Transaction ${id} deleted by user ${userId}`);
  }

  async getSummaryByCategory(startDate?: string, endDate?: string) {
    const where: Prisma.TransactionWhereInput = {
      status: { not: TransactionStatus.CANCELLED },
      ...(startDate || endDate
        ? {
            dueDate: {
              ...(startDate && { gte: new Date(startDate) }),
              ...(endDate && { lte: new Date(endDate) }),
            },
          }
        : {}),
    };

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: { category: true },
    });

    const summary = transactions.reduce((acc, tx) => {
      const key = tx.categoryId;
      if (!acc[key]) {
        acc[key] = {
          categoryId: tx.categoryId,
          categoryName: tx.category.name,
          categoryColor: tx.category.color,
          type: tx.type,
          total: 0,
          count: 0,
        };
      }
      acc[key].total += Number(tx.amount);
      acc[key].count += 1;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(summary).sort((a: any, b: any) => b.total - a.total);
  }
}
