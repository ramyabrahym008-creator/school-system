import { AttendanceStatus } from '../enums';

export class AttendanceRecord {
  private readonly id: string;
  private readonly studentId: string;
  private _status: AttendanceStatus;
  private readonly _recordedAt: Date;

  constructor(id: string, studentId: string, status: AttendanceStatus, recordedAt: Date = new Date()) {
    this.id = id;
    this.studentId = studentId;
    this._status = status;
    this._recordedAt = recordedAt;
  }

  public getId(): string { return this.id; }
  public getStudentId(): string { return this.studentId; }
  public getStatus(): AttendanceStatus { return this._status; }
  public getRecordedAt(): Date { return this._recordedAt; }

  public setStatus(status: AttendanceStatus): void {
    this._status = status;
  }

  public isAbsent(): boolean {
    return this._status === AttendanceStatus.ABSENT;
  }
}

export class Attendance {
  private readonly id: string;
  private readonly date: Date;
  private readonly sectionId: string;
  private _records: AttendanceRecord[] = []; // Composition

  constructor(id: string, date: Date, sectionId: string) {
    this.id = id;
    this.date = date;
    this.sectionId = sectionId;
  }

  public getId(): string { return this.id; }
  public getDate(): Date { return this.date; }
  public getSectionId(): string { return this.sectionId; }
  public getRecords(): readonly AttendanceRecord[] { return this._records; }

  public addRecord(record: AttendanceRecord): void {
    const exists = this._records.some((r) => r.getStudentId() === record.getStudentId());
    if (exists) {
      throw new Error('تم تسجيل حضور هذا الطالب مسبقاً لهذا اليوم');
    }
    this._records.push(record);
  }

  public getAttendanceRate(): number {
    if (this._records.length === 0) return 0;
    const presentCount = this._records.filter(
      (r) => r.getStatus() === AttendanceStatus.PRESENT || r.getStatus() === AttendanceStatus.LATE
    ).length;
    return Number(((presentCount / this._records.length) * 100).toFixed(2));
  }
}