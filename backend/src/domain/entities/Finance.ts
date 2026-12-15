import { InvoiceStatus, PaymentMethodType } from '../enums';

export class Payment {
  private readonly id: string;
  private readonly _amount: number;
  private readonly _method: PaymentMethodType;
  private readonly _receiptNo: string;
  private readonly _paidAt: Date;

  constructor(id: string, amount: number, method: PaymentMethodType, receiptNo: string, paidAt: Date = new Date()) {
    if (amount <= 0) {
      throw new Error('مبلغ الدفعة يجب أن يكون أكبر من صفر');
    }
    this.id = id;
    this._amount = amount;
    this._method = method;
    this._receiptNo = receiptNo;
    this._paidAt = paidAt;
  }

  public getId(): string { return this.id; }
  public getAmount(): number { return this._amount; }
  public getMethod(): PaymentMethodType { return this._method; }
  public getReceiptNo(): string { return this._receiptNo; }
  public getPaidAt(): Date { return this._paidAt; }
}

export class Invoice {
  private readonly id: string;
  private readonly studentId: string;
  private _totalAmount: number;
  private _discountAmount: number;
  private _paidAmount: number = 0;
  private _status: InvoiceStatus = InvoiceStatus.UNPAID;
  private _payments: Payment[] = []; // Composition

  constructor(id: string, studentId: string, totalAmount: number, discountAmount: number = 0) {
    if (totalAmount <= 0) throw new Error('إجمالي الفاتورة يجب أن يكون أكبر من صفر');
    if (discountAmount < 0 || discountAmount > totalAmount) {
      throw new Error('قيمة الخصم غير صالحة');
    }
    this.id = id;
    this.studentId = studentId;
    this._totalAmount = totalAmount;
    this._discountAmount = discountAmount;
  }

  public getId(): string { return this.id; }
  public getStudentId(): string { return this.studentId; }
  public getNetAmount(): number { return this._totalAmount - this._discountAmount; }
  public getPaidAmount(): number { return this._paidAmount; }
  public getRemainingBalance(): number { return this.getNetAmount() - this._paidAmount; }
  public getStatus(): InvoiceStatus { return this._status; }
  public getPayments(): readonly Payment[] { return this._payments; }

  public applyPayment(payment: Payment): void {
    if (this._status === InvoiceStatus.CANCELLED) {
      throw new Error('لا يمكن الدفع لفاتورة ملغاة');
    }
    if (payment.getAmount() > this.getRemainingBalance()) {
      throw new Error('مبلغ الدفعة يتجاوز المبلغ المتبقي على الفاتورة');
    }
    this._payments.push(payment);
    this._paidAmount += payment.getAmount();
    this._status = this.getRemainingBalance() === 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL;
  }
}