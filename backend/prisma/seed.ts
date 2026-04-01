import { PrismaClient, UserRole, TransactionType, TransactionStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Users
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@finops.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@finops.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  const managerPassword = await bcrypt.hash('Manager@123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@finops.com' },
    update: {},
    create: {
      name: 'Finance Manager',
      email: 'manager@finops.com',
      passwordHash: managerPassword,
      role: UserRole.MANAGER,
    },
  });

  const analystPassword = await bcrypt.hash('Analyst@123', 10);
  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@finops.com' },
    update: {},
    create: {
      name: 'Finance Analyst',
      email: 'analyst@finops.com',
      passwordHash: analystPassword,
      role: UserRole.ANALYST,
    },
  });

  // Accounts
  const checkingAccount = await prisma.account.upsert({
    where: { id: 'acc-checking-001' },
    update: {},
    create: {
      id: 'acc-checking-001',
      name: 'Conta Corrente Principal',
      description: 'Conta corrente operacional da empresa',
      balance: 150000.00,
    },
  });

  const savingsAccount = await prisma.account.upsert({
    where: { id: 'acc-savings-001' },
    update: {},
    create: {
      id: 'acc-savings-001',
      name: 'Conta Poupança Reserva',
      description: 'Reserva financeira estratégica',
      balance: 80000.00,
    },
  });

  // Cost Centers
  const costCenters = await Promise.all([
    prisma.costCenter.upsert({
      where: { code: 'CC-TI' },
      update: {},
      create: { code: 'CC-TI', name: 'Tecnologia da Informação', description: 'Despesas de TI e infraestrutura' },
    }),
    prisma.costCenter.upsert({
      where: { code: 'CC-MKT' },
      update: {},
      create: { code: 'CC-MKT', name: 'Marketing', description: 'Campanhas e publicidade' },
    }),
    prisma.costCenter.upsert({
      where: { code: 'CC-RH' },
      update: {},
      create: { code: 'CC-RH', name: 'Recursos Humanos', description: 'Folha de pagamento e benefícios' },
    }),
    prisma.costCenter.upsert({
      where: { code: 'CC-OPS' },
      update: {},
      create: { code: 'CC-OPS', name: 'Operações', description: 'Custos operacionais gerais' },
    }),
  ]);

  // Categories
  const incomeCategories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'cat-sales' },
      update: {},
      create: { id: 'cat-sales', name: 'Vendas', type: TransactionType.INCOME, color: '#22c55e' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-services' },
      update: {},
      create: { id: 'cat-services', name: 'Serviços Prestados', type: TransactionType.INCOME, color: '#16a34a' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-investments' },
      update: {},
      create: { id: 'cat-investments', name: 'Rendimentos', type: TransactionType.INCOME, color: '#15803d' },
    }),
  ]);

  const expenseCategories = await Promise.all([
    prisma.category.upsert({
      where: { id: 'cat-payroll' },
      update: {},
      create: { id: 'cat-payroll', name: 'Folha de Pagamento', type: TransactionType.EXPENSE, color: '#ef4444' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-infra' },
      update: {},
      create: { id: 'cat-infra', name: 'Infraestrutura', type: TransactionType.EXPENSE, color: '#dc2626' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-marketing-exp' },
      update: {},
      create: { id: 'cat-marketing-exp', name: 'Marketing', type: TransactionType.EXPENSE, color: '#b91c1c' },
    }),
    prisma.category.upsert({
      where: { id: 'cat-utilities' },
      update: {},
      create: { id: 'cat-utilities', name: 'Utilidades', type: TransactionType.EXPENSE, color: '#f97316' },
    }),
  ]);

  // Transactions - last 3 months
  const now = new Date();
  const transactions = [
    {
      description: 'Contrato Mensal - Cliente Alpha',
      amount: 45000.00,
      type: TransactionType.INCOME,
      status: TransactionStatus.PAID,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 5),
      paidAt: new Date(now.getFullYear(), now.getMonth(), 5),
      userId: analyst.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-services',
      costCenterId: costCenters[0].id,
    },
    {
      description: 'Venda de Licenças - Lote Q1',
      amount: 28500.00,
      type: TransactionType.INCOME,
      status: TransactionStatus.PAID,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 10),
      paidAt: new Date(now.getFullYear(), now.getMonth(), 10),
      userId: analyst.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-sales',
      costCenterId: costCenters[1].id,
    },
    {
      description: 'Folha de Pagamento - Mês Atual',
      amount: 62000.00,
      type: TransactionType.EXPENSE,
      status: TransactionStatus.PAID,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 5),
      paidAt: new Date(now.getFullYear(), now.getMonth(), 5),
      userId: manager.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-payroll',
      costCenterId: costCenters[2].id,
    },
    {
      description: 'AWS - Infraestrutura Cloud',
      amount: 8750.00,
      type: TransactionType.EXPENSE,
      status: TransactionStatus.PAID,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 1),
      paidAt: new Date(now.getFullYear(), now.getMonth(), 1),
      userId: analyst.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-infra',
      costCenterId: costCenters[0].id,
    },
    {
      description: 'Campanha Google Ads - Q1',
      amount: 12000.00,
      type: TransactionType.EXPENSE,
      status: TransactionStatus.PENDING,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 20),
      userId: manager.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-marketing-exp',
      costCenterId: costCenters[1].id,
    },
    {
      description: 'Contrato Mensal - Cliente Beta',
      amount: 32000.00,
      type: TransactionType.INCOME,
      status: TransactionStatus.PENDING,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 15),
      userId: analyst.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-services',
      costCenterId: costCenters[0].id,
    },
    {
      description: 'Aluguel Escritório',
      amount: 9500.00,
      type: TransactionType.EXPENSE,
      status: TransactionStatus.OVERDUE,
      dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 10),
      userId: manager.id,
      accountId: checkingAccount.id,
      categoryId: 'cat-utilities',
      costCenterId: costCenters[3].id,
    },
    {
      description: 'Rendimento Poupança',
      amount: 1200.00,
      type: TransactionType.INCOME,
      status: TransactionStatus.PAID,
      dueDate: new Date(now.getFullYear(), now.getMonth(), 1),
      paidAt: new Date(now.getFullYear(), now.getMonth(), 1),
      userId: admin.id,
      accountId: savingsAccount.id,
      categoryId: 'cat-investments',
    },
  ];

  for (const tx of transactions) {
    await prisma.transaction.create({ data: tx });
  }

  console.log('✅ Seed completed successfully');
  console.log('');
  console.log('📋 Test credentials:');
  console.log('  Admin:   admin@finops.com    / Admin@123');
  console.log('  Manager: manager@finops.com  / Manager@123');
  console.log('  Analyst: analyst@finops.com  / Analyst@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
