import { User, UserProps } from './User';
import { AdminLevel, PersonType } from '../enums';

export interface AdministratorProps extends UserProps {
  adminLevel: AdminLevel;
  department?: string | null;
}

export class Administrator extends User {
  private _adminLevel: AdminLevel;
  private _department: string | null;

  constructor(props: AdministratorProps) {
    super(props);
    this._adminLevel = props.adminLevel;
    this._department = props.department ?? null;
  }

  public getAdminLevel(): AdminLevel {
    return this._adminLevel;
  }

  public getDepartment(): string | null {
    return this._department;
  }

  public isSuperAdmin(): boolean {
    return this._adminLevel === AdminLevel.SUPER;
  }

  public getPersonType(): PersonType {
    return PersonType.ADMINISTRATOR;
  }

  public getProfileSummary(): string {
    const levelLabel = this.isSuperAdmin() ? 'مدير النظام العام' : 'مدير المدرسة';
    return `${levelLabel}: ${this._fullName}`;
  }
}