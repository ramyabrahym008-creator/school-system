import { PrismaClient, PaymentMethodType, PersonType, SchoolType } from '@prisma/client';
import { Invoice as DomainInvoice, Payment as DomainPayment } from '../../domain/entities/Finance';
import { IPaymentMethod } from '../../domain/interfaces';
import { CashPaymentMethod, CardPaymentMethod, BankTransferPaymentMethod } from '../../infrastructure/payments/PaymentStrategies';
import { PaymentMethodType as DomainMethod } from '../../domain/enums';

export class FinanceService {
  constructor(private readonly prisma: PrismaClient) {}

  private async ensurePrivateSchool() {
    const school = await this.prisma.school.findFirst();
    if (school?.schoolType === SchoolType.PUBLIC) {
      throw new Error('التعليم مجاني في المدرسة الحكومية ولا توجد رسوم دراسية');
    }
  }

  public async listInvoices(userId: string, personType: string) {
    if (personType === PersonType.STUDENT) {
      const st = await this.prisma.student.findUnique({ where: { userId } });
      return this.prisma.invoice.findMany({
        where: { studentId: st?.id ?? '' },
        include: { student: { include: { user: { select: { fullName: true } } } }, payments: true },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (personType === PersonType.PARENT) {
      const parent = await this.prisma.parent.findUnique({ where: { userId }, include: { children: true } });
      const childIds = parent?.children.map((c) => c.studentId) ?? [];
      return this.prisma.invoice.findMany({
        where: { studentId: { in: childIds } },
        include: { student: { include: { user: { select: { fullName: true } } } }, payments: true },
        orderBy: { createdAt: 'desc' },
      });
    }
    return this.prisma.invoice.findMany({
      include: { student: { include: { user: { select: { fullName: true } } } }, payments: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async createInvoice(studentId: string, title: string, totalAmount: number, discountAmount: number = 0, dueDate: string) {
    await this.ensurePrivateSchool();
    const domainInvoice = new DomainInvoice('temp', studentId, totalAmount, discountAmount);
    return this.prisma.invoice.create({
      data: { studentId, title, totalAmount, discountAmount, paidAmount: 0, status: domainInvoice.getStatus(), dueDate: new Date(dueDate) },
    });
  }

  public async payInvoice(invoiceId: string, amount: number, method: PaymentMethodType, detail?: string) {
    await this.ensurePrivateSchool();
    const invRow = await this.prisma.invoice.findUniqueOrThrow({ where: { id: invoiceId }, include: { payments: true } });
    const domainInvoice = new DomainInvoice(invRow.id, invRow.studentId, invRow.totalAmount, invRow.discountAmount);
    for (const p of invRow.payments) {
      domainInvoice.applyPayment(new DomainPayment(p.id, p.amount, p.method as unknown as DomainMethod, p.receiptNo, p.paidAt));
    }

    const strategy: IPaymentMethod =
      method === PaymentMethodType.CARD
        ? new CardPaymentMethod(detail || '0000')
        : method === PaymentMethodType.BANK_TRANSFER
          ? new BankTransferPaymentMethod(detail || `REF-${Date.now()}`)
          : new CashPaymentMethod();

    const paymentResult = await strategy.processPayment(amount);
    if (!paymentResult.success) throw new Error(paymentResult.message);

    const newPayment = new DomainPayment('new', amount, method as unknown as DomainMethod, paymentResult.transactionRef);
    domainInvoice.applyPayment(newPayment);

    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({ data: { invoiceId, amount, method, receiptNo: paymentResult.transactionRef } });
      const updatedInvoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: { paidAmount: domainInvoice.getPaidAmount(), status: domainInvoice.getStatus() },
        include: { payments: true },
      });
      return { payment, invoice: updatedInvoice, message: paymentResult.message };
    });
  }
}
