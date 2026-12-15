import { User, UserProps } from './User';
import { PersonType } from '../enums';

export interface TeacherProps extends UserProps {
  employeeCode: string;
  specialization: string;
  maxWeeklyHours?: number;
}

export class Teacher extends User {
  private _employeeCode: string;
  private _specialization: string;
  private _maxWeeklyHours: number;

  constructor(props: TeacherProps) {
    super(props);
    if (!props.employeeCode.trim()) {
      throw new Error('الرمز الوظيفي للمدرس مطلوب');
    }
    if (!props.specialization.trim()) {
      throw new Error('التخصص العلمي مطلوب');
    }
    this._employeeCode = props.employeeCode.trim().toUpperCase();
    this._specialization = props.specialization.trim();
    this._maxWeeklyHours = this.validateHours(props.maxWeeklyHours ?? 24);
  }

  public getEmployeeCode(): string {
    return this._employeeCode;
  }

  public getSpecialization(): string {
    return this._specialization;
  }

  public getMaxWeeklyHours(): number {
    return this._maxWeeklyHours;
  }

  public setSpecialization(specialization: string): void {
    if (!specialization.trim()) {
      throw new Error('التخصص العلمي لا يمكن أن يكون فارغاً');
    }
    this._specialization = specialization.trim();
  }

  public setMaxWeeklyHours(hours: number): void {
    this._maxWeeklyHours = this.validateHours(hours);
  }

  public canTakeExtraHour(currentHours: number): boolean {
    return currentHours < this._maxWeeklyHours;
  }

  private validateHours(hours: number): number {
    if (hours < 1 || hours > 40) {
      throw new Error('العبء التدريسي الأسبوعي يجب أن يكون بين 1 و 40 ساعة');
    }
    return hours;
  }

  public getPersonType(): PersonType {
    return PersonType.TEACHER;
  }

  public getProfileSummary(): string {
    return `مدرس: ${this._fullName} (${this._employeeCode}) - التخصص: ${this._specialization}`;
  }
}