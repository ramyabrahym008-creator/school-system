import { Person, PersonProps } from './Person';
import { Role } from './Role';
import { PersonType } from '../enums';

export interface UserProps extends PersonProps {
  username: string;
  passwordHash: string;
  isActive?: boolean;
  role: Role;
}

export abstract class User extends Person {
  private _username: string;
  private _passwordHash: string;
  private _isActive: boolean;
  private _role: Role;

  constructor(props: UserProps) {
    super(props);
    this._username = this.validateUsername(props.username);
    this._passwordHash = props.passwordHash;
    this._isActive = props.isActive ?? true;
    this._role = props.role;
  }

  public getUsername(): string {
    return this._username;
  }

  public getPasswordHash(): string {
    return this._passwordHash;
  }

  public isActive(): boolean {
    return this._isActive;
  }

  public getRole(): Role {
    return this._role;
  }

  public setRole(role: Role): void {
    this._role = role;
  }

  public setPasswordHash(hash: string): void {
    if (!hash || hash.length < 10) {
      throw new Error('تجزئة كلمة المرور غير صالحة');
    }
    this._passwordHash = hash;
  }

  public activate(): void {
    this._isActive = true;
  }

  public deactivate(): void {
    this._isActive = false;
  }

  public hasPermission(permission: string): boolean {
    return this._isActive && this._role.hasPermission(permission);
  }

  private validateUsername(username: string): string {
    const clean = username.trim().toLowerCase();
    if (clean.length < 3) {
      throw new Error('اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
    }
    return clean;
  }

  public abstract getPersonType(): PersonType;
}