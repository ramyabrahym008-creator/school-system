import 'dotenv/config';
import { PrismaClient, SchoolType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const rolesData = [
    { name: 'SUPER_ADMIN', perms: ['*'] },
    { name: 'SCHOOL_ADMIN', perms: ['student:create', 'student:read', 'student:update', 'student:archive', 'teacher:create', 'teacher:read', 'teacher:update', 'class:create', 'class:read', 'subject:create', 'subject:read', 'attendance:read', 'attendance:export', 'exam:read', 'grade:read', 'grade:export', 'timetable:create', 'timetable:read', 'payment:create', 'payment:read', 'notification:create', 'report:export', 'settings:update'] },
    { name: 'TEACHER', perms: ['student:read', 'class:read', 'subject:read', 'attendance:create', 'attendance:read', 'exam:create', 'exam:read', 'grade:create', 'grade:update', 'grade:read', 'timetable:read', 'notification:create'] },
    { name: 'STUDENT', perms: ['student:read', 'class:read', 'subject:read', 'attendance:read', 'grade:read', 'timetable:read', 'payment:read', 'notification:read'] },
    { name: 'PARENT', perms: ['student:read', 'attendance:read', 'grade:read', 'timetable:read', 'payment:read', 'notification:read'] },
  ];

  for (const r of rolesData) {
    const role = await prisma.role.upsert({ where: { name: r.name }, update: {}, create: { name: r.name, description: `دور ${r.name}` } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const code of r.perms) {
      const perm = await prisma.permission.upsert({ where: { code }, update: {}, create: { code } });
      await prisma.rolePermission.create({ data: { roleId: role.id, permissionId: perm.id } });
    }
  }

  let school = await prisma.school.findFirst();
  if (!school) {
    school = await prisma.school.create({ data: { name: 'مدرسة المستقبل الذكية', academicYear: '2026-2027', schoolType: SchoolType.PRIVATE, principalName: 'مدير المدرسة' } });
  }

  await prisma.classroom.deleteMany({ where: { schoolId: school.id } });
  const allGrades = [
    { name: 'الأول الابتدائي', level: 1 }, { name: 'الثاني الابتدائي', level: 2 },
    { name: 'الثالث الابتدائي', level: 3 }, { name: 'الرابع الابتدائي', level: 4 },
    { name: 'الخامس الابتدائي', level: 5 }, { name: 'السادس الابتدائي', level: 6 },
    { name: 'الأول المتوسط', level: 7 }, { name: 'الثاني المتوسط', level: 8 },
    { name: 'الثالث المتوسط', level: 9 }, { name: 'الرابع الإعدادي', level: 10 },
    { name: 'الخامس الإعدادي', level: 11 }, { name: 'السادس الإعدادي', level: 12 },
  ];

  let grade7ClassroomId = '';
  for (const g of allGrades) {
    const cls = await prisma.classroom.create({ data: { schoolId: school.id, name: g.name, gradeLevel: g.level } });
    await prisma.classSection.create({ data: { classroomId: cls.id, name: 'شعبة أ', capacity: 30 } });
    if (g.level === 7) grade7ClassroomId = cls.id;
  }

  const sevenSubjects = [
    { code: 'ISL-1', name: 'التربية الإسلامية', gradeLevel: 7 },
    { code: 'ARB-1', name: 'اللغة العربية', gradeLevel: 7 },
    { code: 'ENG-1', name: 'اللغة الإنجليزية', gradeLevel: 7 },
    { code: 'MATH-7', name: 'الرياضيات', gradeLevel: 7 },
    { code: 'SCI-1', name: 'العلوم', gradeLevel: 7 },
    { code: 'SOC-1', name: 'الاجتماعيات', gradeLevel: 7 },
    { code: 'COMP-1', name: 'الحاسوب', gradeLevel: 7 },
  ];

  let mathSubjectId = '';
  for (const sub of sevenSubjects) {
    const s = await prisma.subject.upsert({ where: { code: sub.code }, update: { name: sub.name }, create: sub });
    if (sub.code === 'MATH-7') mathSubjectId = s.id;
  }

  if (grade7ClassroomId && mathSubjectId) {
    const existingExam = await prisma.exam.findFirst({ where: { subjectId: mathSubjectId } });
    if (!existingExam) {
      await prisma.exam.create({
        data: { title: 'امتحان الشهر الأول - الرياضيات', examDate: new Date('2026-12-20'), maxScore: 100, passMark: 50, subjectId: mathSubjectId, classroomId: grade7ClassroomId },
      });
    }
  }

  console.log('DONE: 12 grades + 7 subjects + settings permission!');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
