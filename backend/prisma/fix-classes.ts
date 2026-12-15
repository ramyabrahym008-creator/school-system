import 'dotenv/config';
import { PrismaClient, SchoolType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const schools = await prisma.school.findMany();
  const mainSchool = schools[0] ?? await prisma.school.create({
    data: { name: 'مدرسة المستقبل الذكية', academicYear: '2026-2027', schoolType: SchoolType.PRIVATE, principalName: 'مدير المدرسة' },
  });

  // حذف أي مدارس أو صفوف إضافية مكررة
  await prisma.classroom.deleteMany({});
  if (schools.length > 1) {
    await prisma.school.deleteMany({ where: { id: { not: mainSchool.id } } });
  }

  const allGrades = [
    { name: 'الأول الابتدائي', level: 1 }, { name: 'الثاني الابتدائي', level: 2 },
    { name: 'الثالث الابتدائي', level: 3 }, { name: 'الرابع الابتدائي', level: 4 },
    { name: 'الخامس الابتدائي', level: 5 }, { name: 'السادس الابتدائي', level: 6 },
    { name: 'الأول المتوسط', level: 7 }, { name: 'الثاني المتوسط', level: 8 },
    { name: 'الثالث المتوسط', level: 9 }, { name: 'الرابع الإعدادي', level: 10 },
    { name: 'الخامس الإعدادي', level: 11 }, { name: 'السادس الإعدادي', level: 12 },
  ];

  let grade7Id = '';
  for (const g of allGrades) {
    const cls = await prisma.classroom.create({ data: { schoolId: mainSchool.id, name: g.name, gradeLevel: g.level } });
    await prisma.classSection.create({ data: { classroomId: cls.id, name: 'شعبة أ', capacity: 30 } });
    if (g.level === 7) grade7Id = cls.id;
  }

  const mathSub = await prisma.subject.findUnique({ where: { code: 'MATH-7' } });
  if (grade7Id && mathSub) {
    await prisma.exam.create({
      data: { title: 'امتحان الشهر الأول - الرياضيات', examDate: new Date('2026-12-20'), maxScore: 100, passMark: 50, subjectId: mathSub.id, classroomId: grade7Id },
    });
  }
  console.log('CLEANED: Exactly 12 classrooms!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
