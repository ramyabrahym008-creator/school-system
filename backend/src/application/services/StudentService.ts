import { PrismaClient, Gender, PersonType, StudentStatus } from '@prisma/client';
import { PasswordHasher } from '../../infrastructure/security/PasswordHasher';
import { Student } from '../../domain/entities/Student';
import { Role } from '../../domain/entities/Role';
import { Gender as DomainGender } from '../../domain/enums';

export interface CreateStudentInput {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  address: string;
  gender: Gender;
  dateOfBirth: string;
  studentCode: string;
  sectionId?: string;
  password?: string;
}

export class StudentService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly hasher: PasswordHasher
  ) {}

  public async listStudents(search?: string, sectionId?: string) {
    return this.prisma.student.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { studentCode: { contains: search, mode: 'insensitive' } },
                { user: { fullName: { contains: search, mode: 'insensitive' } } },
                { user: { email: { contains: search, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(sectionId ? { enrollments: { some: { sectionId, status: 'ACTIVE' } } } : {}),
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true, address: true, gender: true, isActive: true } },
        enrollments: { include: { section: { include: { classroom: true } } } },
      },
      orderBy: { enrollmentDate: 'desc' },
    });
  }

  public async createStudent(input: CreateStudentInput) {
    const studentRoleRow = await this.prisma.role.findUniqueOrThrow({ where: { name: 'STUDENT' } });
    const passwordHash = await this.hasher.hash(input.password || 'Password123!');

    // التحقق عبر كيان OOP قبل الحفظ (Encapsulation)
    const domainStudent = new Student({
      id: 'temp',
      fullName: input.fullName,
      dateOfBirth: new Date(input.dateOfBirth),
      gender: input.gender as unknown as DomainGender,
      address: input.address,
      phone: input.phone,
      email: input.email,
      username: input.username,
      passwordHash,
      role: new Role({ id: studentRoleRow.id, name: studentRoleRow.name, permissions: [] }),
      studentCode: input.studentCode,
    });

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username: domainStudent.getUsername(),
          email: domainStudent.getEmail(),
          passwordHash,
          fullName: domainStudent.getFullName(),
          dateOfBirth: domainStudent.getDateOfBirth(),
          gender: input.gender,
          address: domainStudent.getAddress(),
          phone: domainStudent.getPhone(),
          personType: PersonType.STUDENT,
          roleId: studentRoleRow.id,
        },
      });

      const student = await tx.student.create({
        data: {
          userId: user.id,
          studentCode: domainStudent.getStudentCode(),
          status: StudentStatus.ACTIVE,
        },
        include: { user: true },
      });

      if (input.sectionId) {
        await tx.enrollment.create({
          data: { studentId: student.id, sectionId: input.sectionId, academicYear: '2026-2027' },
        });
      }

      await tx.auditLog.create({
        data: { userId: user.id, action: 'CREATE_STUDENT', entity: 'Student', entityId: student.id },
      });

      return student;
    });
  }

  public async archiveStudent(studentId: string) {
    const student = await this.prisma.student.update({
      where: { id: studentId },
      data: { status: StudentStatus.ARCHIVED, user: { update: { isActive: false } } },
      include: { user: true },
    });
    return student;
  }
}
