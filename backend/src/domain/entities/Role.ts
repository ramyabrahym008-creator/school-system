export interface RoleProps {
  id: string;
  name: string;
  permissions: string[];
}

export class Role {
  private readonly id: string;
  private _name: string;
  private _permissions: Set<string>;

  constructor(props: RoleProps) {
    this.id = props.id;
    this._name = props.name.trim().toUpperCase();
    this._permissions = new Set(props.permissions.map((p) => p.trim()));
  }

  public getId(): string {
    return this.id;
  }

  public getName(): string {
    return this._name;
  }

  public getPermissions(): string[] {
    return Array.from(this._permissions);
  }

  public hasPermission(permission: string): boolean {
    return this._permissions.has(permission) || this._permissions.has('*');
  }

  public addPermission(permission: string): void {
    const clean = permission.trim();
    if (!clean.includes(':') && clean !== '*') {
      throw new Error('صيغة الصلاحية يجب أن تكون resource:action');
    }
    this._permissions.add(clean);
  }

  public removePermission(permission: string): void {
    this._permissions.delete(permission.trim());
  }
}