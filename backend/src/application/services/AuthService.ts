import { PrismaClient } from '@prisma/client';
import { PasswordHasher } from '../../infrastructure/security/PasswordHasher';
import { JwtService } from '../../infrastructure/security/JwtService';
import { PersonType } from '../../domain/enums';

export class AuthService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly hasher: PasswordHasher,
    private readonly jwtService: JwtService
  ) {}

  public async login(username: string, plainPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        student: true,
        teacher: true,
        parent: true,
        administrator: true,
      },
    });

    if (!user || !user.isActive) {
      throw new Error('اسم المستخدم غير موجود أو الحساب معطل');
    }

    const isValid = await this.hasher.verify(plainPassword, user.passwordHash);
    if (!isValid) {
      throw new Error('كلمة المرور غير صحيحة');
    }

    const permissions = user.role.permissions.map((rp) => rp.permission.code);
    const token = this.jwtService.sign({
      userId: user.id,
      username: user.username,
      roleName: user.role.name,
      personType: user.personType as PersonType,
      permissions,
    });

    await this.prisma.auditLog.create({
      data: { userId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id },
    });

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role.name,
        personType: user.personType,
        permissions,
        studentId: user.student?.id ?? null,
        teacherId: user.teacher?.id ?? null,
        parentId: user.parent?.id ?? null,
      },
    };
  }
}
