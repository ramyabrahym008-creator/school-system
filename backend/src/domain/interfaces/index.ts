import { PaymentMethodType } from '../enums';

export interface IRepository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<void>;
}

export interface PaymentResult {
  success: boolean;
  transactionRef: string;
  message: string;
}

export interface IPaymentMethod {
  getMethodType(): PaymentMethodType;
  processPayment(amount: number): Promise<PaymentResult>;
}

export interface ReportOutput {
  filename: string;
  mimeType: string;
  content: string;
}

export interface IReportGenerator {
  getFormat(): 'EXCEL' | 'PDF';
  generate(title: string, headers: string[], rows: (string | number)[][]): ReportOutput;
}

export interface INotificationChannel {
  getChannelName(): string;
  send(recipientId: string, title: string, body: string): Promise<void>;
}