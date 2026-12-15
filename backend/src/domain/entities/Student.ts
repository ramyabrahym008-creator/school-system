import { User, UserProps } from './User';
import { PersonType, StudentStatus } from '../enums';

export interface StudentProps extends UserProps {
  studentCode: string;
  status?: StudentStatus;
  enrollmentDate?: Date;
  photoUrl?: string | null;
}

export class Student extends User {
  private _studentCode: string;
  private _status: StudentStatus;
  private _enrollmentDate: Date;
  private _photoUrl: string | null;

  constructor(props: StudentProps) {
    super(props);
    if (!props.studentCode.trim()) {
      throw new Error('الرقم التعريفي للطالب مطلوب');
    }
    this._studentCode = props.studentCode.trim().toUpperCase();
    this._status = props.status ?? StudentStatus.ACTIVE;
    this._enrollmentDate = props.enrollmentDate ?? new Date();
    this._photoUrl = props.photoUrl ?? null;
  }

  public getStudentCode(): string {
    return this._studentCode;
  }

  public getStatus(): StudentStatus {
    return this._status;
  }

  public getEnrollmentDate(): Date {
    return this._enrollmentDate;
  }

  public getPhotoUrl(): string | null {
    return this._photoUrl;
  }

  public setStatus(status: StudentStatus): void {
    this._status = status;
  }

  public archive(): void {
    this._status = StudentStatus.ARCHIVED;
    this.deactivate();
  }

  public calculateAverage(scores: number[]): number {
    if (scores.length === 0) return 0;
    const total = scores.reduce((sum, s) => sum + s, 0);
    return Number((total / scores.length).toFixed(2));
  }

  public getPersonType(): PersonType {
    return PersonType.STUDENT;
  }

  public getProfileSummary(): string {
    return `طالب: ${this._fullName} (${this._studentCode}) - الحالة: ${this._status}`;
  }
}