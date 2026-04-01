import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { TransactionsService } from './transactions.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrisma = {
  transaction: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  account: { findUnique: jest.fn() },
  category: { findUnique: jest.fn() },
};

describe('TransactionsService', () => {
  let service: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should throw if account not found', async () => {
      mockPrisma.account.findUnique.mockResolvedValue(null);
      await expect(
        service.create(
          { description: 'Test', amount: 100, type: TransactionType.EXPENSE, dueDate: '2024-01-01', accountId: 'acc-1', categoryId: 'cat-1' },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw if category type mismatches', async () => {
      mockPrisma.account.findUnique.mockResolvedValue({ id: 'acc-1', isActive: true });
      mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1', type: TransactionType.INCOME, isActive: true });

      await expect(
        service.create(
          { description: 'Test', amount: 100, type: TransactionType.EXPENSE, dueDate: '2024-01-01', accountId: 'acc-1', categoryId: 'cat-1' },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create transaction successfully', async () => {
      mockPrisma.account.findUnique.mockResolvedValue({ id: 'acc-1', isActive: true });
      mockPrisma.category.findUnique.mockResolvedValue({ id: 'cat-1', type: TransactionType.EXPENSE, isActive: true });
      const created = { id: 'tx-1', description: 'Test', amount: 100 };
      mockPrisma.transaction.create.mockResolvedValue(created);

      const result = await service.create(
        { description: 'Test', amount: 100, type: TransactionType.EXPENSE, dueDate: '2024-01-01', accountId: 'acc-1', categoryId: 'cat-1' },
        'user-1',
      );

      expect(result).toEqual(created);
      expect(mockPrisma.transaction.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateStatus', () => {
    it('should throw when transitioning from PAID to any status', async () => {
      mockPrisma.transaction.findUnique.mockResolvedValue({
        id: 'tx-1',
        status: TransactionStatus.PAID,
        account: {}, category: {}, costCenter: null, user: {},
      });

      await expect(
        service.updateStatus('tx-1', TransactionStatus.CANCELLED, 'user-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should allow PENDING -> PAID transition', async () => {
      mockPrisma.transaction.findUnique.mockResolvedValue({
        id: 'tx-1',
        status: TransactionStatus.PENDING,
        paidAt: null,
        account: {}, category: {}, costCenter: null, user: {},
      });
      mockPrisma.transaction.update.mockResolvedValue({ id: 'tx-1', status: TransactionStatus.PAID });

      const result = await service.updateStatus('tx-1', TransactionStatus.PAID, 'user-1');
      expect(result.status).toBe(TransactionStatus.PAID);
    });
  });

  describe('remove', () => {
    it('should throw when trying to delete a PAID transaction', async () => {
      mockPrisma.transaction.findUnique.mockResolvedValue({
        id: 'tx-1',
        status: TransactionStatus.PAID,
        account: {}, category: {}, costCenter: null, user: {},
      });

      await expect(service.remove('tx-1', 'user-1')).rejects.toThrow(BadRequestException);
    });
  });
});
