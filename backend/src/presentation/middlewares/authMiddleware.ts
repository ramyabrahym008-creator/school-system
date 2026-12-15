import { Request, Response, NextFunction } from 'express';
import { JwtService, TokenPayload } from '../../infrastructure/security/JwtService';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export function authenticate(jwtService: JwtService) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'غير مصرح: يرجى تسجيل الدخول' });
      return;
    }

    try {
      const token = authHeader.slice(7);
      req.user = jwtService.verify(token);
      next();
    } catch {
      res.status(401).json({ error: 'انتهت صلاحية الجلسة أو التوكن غير صالح' });
    }
  };
}

export function authorize(requiredPermission: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const perms = req.user?.permissions ?? [];
    if (!perms.includes('*') && !perms.includes(requiredPermission)) {
      res.status(403).json({ error: `ممنوع: تفتقر إلى صلاحية ${requiredPermission}` });
      return;
    }
    next();
  };
}
