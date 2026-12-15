import jwt from 'jsonwebtoken';
import { PersonType } from '../../domain/enums';

export interface TokenPayload {
  userId: string;
  username: string;
  roleName: string;
  personType: PersonType;
  permissions: string[];
}

export class JwtService {
  private readonly secret: string;
  private readonly expiresIn: string;

  constructor(secret?: string, expiresIn: string = '7d') {
    this.secret = secret || process.env.JWT_SECRET || 'dev-secret-key';
    this.expiresIn = expiresIn;
  }

  public sign(payload: TokenPayload): string {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn as jwt.SignOptions['expiresIn'] });
  }

  public verify(token: string): TokenPayload {
    return jwt.verify(token, this.secret) as TokenPayload;
  }
}
