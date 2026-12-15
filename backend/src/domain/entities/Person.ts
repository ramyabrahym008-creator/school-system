import { Gender } from '../enums';

export interface PersonProps {
  id: string;
  fullName: string;
  dateOfBirth: Date;
  gender: Gender;
  address: string;
  phone: string;
  email: string;
}

export abstract class Person {
  protected readonly id: string;
  protected _fullName: string;
  protected _dateOfBirth: Date;
  protected _gender: Gender;
  protected _address: string;
  protected _phone: string;
  protected _email: string;

  constructor(props: PersonProps) {
    this.id = props.id;
    this._fullName = this.validateName(props.fullName);
    this._dateOfBirth = props.dateOfBirth;
    this._gender = props.gender;
    this._address = this.validateAddress(props.address);
    this._phone = this.validatePhone(props.phone);
    this._email = this.validateEmail(props.email);
  }

  public getId(): string {
    return this.id;
  }

  public getFullName(): string {
    return this._fullName;
  }

  public getDateOfBirth(): Date {
    return this._dateOfBirth;
  }

  public getGender(): Gender {
    return this._gender;
  }

  public getAddress(): string {
    return this._address;
  }

  public getPhone(): string {
    return this._phone;
  }

  public getEmail(): string {
    return this._email;
  }

  public setFullName(name: string): void {
    this._fullName = this.validateName(name);
  }

  public setAddress(address: string): void {
    this._address = this.validateAddress(address);
  }

  public setPhone(phone: string): void {
    this._phone = this.validatePhone(phone);
  }

  public setEmail(email: string): void {
    this._email = this.validateEmail(email);
  }

  private validateName(name: string): string {
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      throw new Error('الاسم الكامل يجب أن يكون 3 أحرف على الأقل');
    }
    return trimmed;
  }

  private validateAddress(address: string): string {
    const trimmed = address.trim();
    if (!trimmed) {
      throw new Error('العنوان لا يمكن أن يكون فارغاً');
    }
    return trimmed;
  }

  private validatePhone(phone: string): string {
    const trimmed = phone.trim();
    if (trimmed.length < 7) {
      throw new Error('رقم الهاتف غير صالح');
    }
    return trimmed;
  }

  private validateEmail(email: string): string {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes('@') || !trimmed.includes('.')) {
      throw new Error('البريد الإلكتروني غير صالح');
    }
    return trimmed;
  }

  public abstract getProfileSummary(): string;
}