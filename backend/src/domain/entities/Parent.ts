import { User, UserProps } from './User';
import { PersonType } from '../enums';

export interface ParentProps extends UserProps {
  nationalId?: string | null;
  occupation?: string | null;
  childrenIds?: string[];
}

export class Parent extends User {
  private _nationalId: string | null;
  private _occupation: string | null;
  private _childrenIds: Set<string>;

  constructor(props: ParentProps) {
    super(props);
    this._nationalId = props.nationalId ?? null;
    this._occupation = props.occupation ?? null;
    this._childrenIds = new Set(props.childrenIds ?? []);
  }

  public getNationalId(): string | null {
    return this._nationalId;
  }

  public getOccupation(): string | null {
    return this._occupation;
  }

  public getChildrenIds(): string[] {
    return Array.from(this._childrenIds);
  }

  public linkChild(studentId: string): void {
    if (!studentId.trim()) {
      throw new Error('معرف الطالب مطلوب');
    }
    this._childrenIds.add(studentId);
  }

  public isParentOf(studentId: string): boolean {
    return this._childrenIds.has(studentId);
  }

  public getPersonType(): PersonType {
    return PersonType.PARENT;
  }

  public getProfileSummary(): string {
    return `ولي أمر: ${this._fullName} - عدد الأبناء المسجلين: ${this._childrenIds.size}`;
  }
}