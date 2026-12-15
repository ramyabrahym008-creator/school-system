import { INotificationChannel } from '../../domain/interfaces';

export interface StoredNotification {
  recipientId: string;
  title: string;
  body: string;
  sentAt: Date;
}

export class InAppNotificationChannel implements INotificationChannel {
  private readonly sentLogs: StoredNotification[] = [];

  public getChannelName(): string {
    return 'IN_APP';
  }

  public async send(recipientId: string, title: string, body: string): Promise<void> {
    this.sentLogs.push({ recipientId, title, body, sentAt: new Date() });
  }

  public getSentLogs(): readonly StoredNotification[] {
    return this.sentLogs;
  }
}

export class EmailNotificationChannel implements INotificationChannel {
  public getChannelName(): string {
    return 'EMAIL';
  }

  public async send(recipientId: string, title: string, body: string): Promise<void> {
    console.log(`[EMAIL -> ${recipientId}] ${title}: ${body}`);
  }
}