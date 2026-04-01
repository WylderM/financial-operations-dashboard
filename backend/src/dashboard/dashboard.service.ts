import { Injectable } from '@nestjs/common';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview(startDate?: string, endDate?: string) {
    const dateFilter = this.buildDateFilter(startDate, endDate);

    const [incomeResult, expenseResult, pendingResult, overdueResult] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { type: TransactionType.INCOME, status: TransactionStatus.PAID, ...dateFilter },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.transaction.aggregate({
        where: { type: TransactionType.EXPENSE, status: TransactionStatus.PAID, ...dateFilter },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.transaction.aggregate({
        where: { status: TransactionStatus.PENDING, ...dateFilter },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.transaction.aggregate({
        where: { status: TransactionStatus.OVERDUE, ...dateFilter },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const totalIncome = Number(incomeResult._sum.amount || 0);
    const totalExpense = Number(expenseResult._sum.amount || 0);
    const balance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      balance,
      pending: {
        amount: Number(pendingResult._sum.amount || 0),
        count: pendingResult._count,
      },
      overdue: {
        amount: Number(overdueResult._sum.amount || 0),
        count: overdueResult._count,
      },
    };
  }

  async getCashFlow(months: number = 6) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months + 1);
    startDate.setDate(1);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        status: { in: [TransactionStatus.PAID] },
        paidAt: { gte: startDate, lte: endDate },
      },
      select: { amount: true, type: true, paidAt: true },
    });

    const monthlyData: Record<string, { income: number; expense: number; month: string }> = {};

    for (let i = 0; i < months; i++) {
      const d = new Date(startDate);
      d.setMonth(d.getMonth() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = {
        month: key,
        income: 0,
        expense: 0,
      };
    }

    for (const tx of transactions) {
      if (!tx.paidAt) continue;
      const key = `${tx.paidAt.getFullYear()}-${String(tx.paidAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        if (tx.type === TransactionType.INCOME) {
          monthlyData[key].income += Number(tx.amount);
        } else {
          monthlyData[key].expense += Number(tx.amount);
        }
      }
    }

    return Object.values(monthlyData).map((m) => ({
      ...m,
      balance: m.income - m.expense,
    }));
  }

  async getAlerts() {
    const overdueTransactions = await this.prisma.transaction.findMany({
      where: { status: TransactionStatus.OVERDUE },
      include: { category: true, account: true },
      orderBy: { amount: 'desc' },
      take: 10,
    });

    const highValuePending = await this.prisma.transaction.findMany({
      where: {
        status: TransactionStatus.PENDING,
        type: TransactionType.EXPENSE,
        amount: { gte: 10000 },
      },
      include: { category: true },
      orderBy: { amount: 'desc' },
      take: 5,
    });

    return {
      overdueTransactions,
      highValuePending,
    };
  }

  private buildDateFilter(startDate?: string, endDate?: string) {
    if (!startDate && !endDate) return {};
    return {
      dueDate: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      },
    };
  }
}
