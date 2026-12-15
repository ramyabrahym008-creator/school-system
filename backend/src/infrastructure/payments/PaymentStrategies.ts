import { PaymentMethodType } from '../../domain/enums';
import { IPaymentMethod, PaymentResult } from '../../domain/interfaces';

export class CashPaymentMethod implements IPaymentMethod {
  public getMethodType(): PaymentMethodType {
    return PaymentMethodType.CASH;
  }

  public async processPayment(amount: number): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, transactionRef: '', message: 'المبلغ غير صالح' };
    }
    return {
      success: true,
      transactionRef: `CASH-${Date.now()}`,
      message: `تم استلام مبلغ ${amount} نقداً`,
    };
  }
}

export class CardPaymentMethod implements IPaymentMethod {
  private readonly lastFourDigits: string;

  constructor(lastFourDigits: string) {
    if (!/^\d{4}$/.test(lastFourDigits)) {
      throw new Error('آخر 4 أرقام من البطاقة غير صالحة');
    }
    this.lastFourDigits = lastFourDigits;
  }

  public getMethodType(): PaymentMethodType {
    return PaymentMethodType.CARD;
  }

  public async processPayment(amount: number): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, transactionRef: '', message: 'المبلغ غير صالح' };
    }
    return {
      success: true,
      transactionRef: `CARD-${this.lastFourDigits}-${Date.now()}`,
      message: `تم خصم ${amount} عبر البطاقة المنتهية بـ ${this.lastFourDigits}`,
    };
  }
}

export class BankTransferPaymentMethod implements IPaymentMethod {
  private readonly referenceNo: string;

  constructor(referenceNo: string) {
    if (!referenceNo.trim()) {
      throw new Error('رقم الحوالة البنكية مطلوب');
    }
    this.referenceNo = referenceNo.trim();
  }

  public getMethodType(): PaymentMethodType {
    return PaymentMethodType.BANK_TRANSFER;
  }

  public async processPayment(amount: number): Promise<PaymentResult> {
    if (amount <= 0) {
      return { success: false, transactionRef: '', message: 'المبلغ غير صالح' };
    }
    return {
      success: true,
      transactionRef: `BANK-${this.referenceNo}`,
      message: `تم توثيق حوالة بنكية بمبلغ ${amount} (مرجع: ${this.referenceNo})`,
    };
  }
}