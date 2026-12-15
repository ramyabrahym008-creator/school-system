import { PrismaClient, AttendanceStatus, PersonType, Weekday, NotificationType } from '@prisma/client';
import { Grade as DomainGrade } from '../../domain/entities/Grade';
import { Attendance as DomainAttendance, AttendanceRecord as DomainAttendanceRecord } from '../../domain/entities/Attendance';
import { AttendanceStatus as DomainAttendanceStatus } from '../../domain/enums';

export class AcademicService {
  constructor(private readonly prisma: PrismaClient) {}

  public async getStructure() {
    const [school, classrooms, subjects, teachers, exams, timetable] = await Promise.all([
      this.prisma.school.findFirst(),
      this.prisma.classroom.findMany({
        orderBy: { gradeLevel: 'asc' },
        include: { sections: { include: { _count: { select: { enrollments: true } } } } },
      }),
      this.prisma.subject.findMany({ orderBy: { code: 'asc' } }),
      this.prisma.teacher.findMany({ include: { user: { select: { fullName: true, email: true } }, subjects: { include: { subject: true } } } }),
      this.prisma.exam.findMany({ include: { subject: true, classroom: true }, orderBy: { examDate: 'desc' } }),
      this.prisma.timetableSlot.findMany({
        include: { section: { include: { classroom: true } }, subject: true, teacher: { include: { user: { select: { fullName: true } } } } },
        orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
      }),
    ]);
    return { school, classrooms, subjects, teachers, exams, timetable };
  }

  public async addTimetableSlot(input: { sectionId: string; subjectId: string; teacherId: string; weekday: Weekday; startTime: string; endTime: string; room: string; }) {
    const conflict = await this.prisma.timetableSlot.findFirst({
      where: {
        weekday: input.weekday,
        startTime: input.startTime,
        OR: [{ teacherId: input.teacherId }, { room: input.room.trim() }, { sectionId: input.sectionId }],
      },
    });
    if (conflict) throw new Error('تعارض في الجدول: المدرس أو القاعة أو الشعبة محجوزة في هذا الوقت');
    return this.prisma.timetableSlot.create({
      data: { ...input, room: input.room.trim() },
      include: { section: { include: { classroom: true } }, subject: true, teacher: { include: { user: { select: { fullName: true } } } } },
    });
  }

  public async recordAttendance(sectionId: string, dateStr: string, items: { studentId: string; status: AttendanceStatus }[]) {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    const domainAttendance = new DomainAttendance('att', date, sectionId);
    for (const item of items) {
      domainAttendance.addRecord(new DomainAttendanceRecord('rec', item.studentId, item.status as unknown as DomainAttendanceStatus));
    }

    return this.prisma.$transaction(async (tx) => {
      const attendance = await tx.attendance.upsert({ where: { date_sectionId: { date, sectionId } }, update: {}, create: { date, sectionId } });

      for (const item of items) {
        await tx.attendanceRecord.upsert({
          where: { attendanceId_studentId: { attendanceId: attendance.id, studentId: item.studentId } },
          update: { status: item.status },
          create: { attendanceId: attendance.id, studentId: item.studentId, status: item.status },
        });

        // إشعار تلقائي للطالب وولي الأمر عند الغياب أو التأخير
        if (item.status === AttendanceStatus.ABSENT || item.status === AttendanceStatus.LATE) {
          const st = await tx.student.findUnique({ where: { id: item.studentId }, include: { parents: { include: { parent: true } } } });
          if (st) {
            const label = item.status === AttendanceStatus.ABSENT ? 'غائب' : 'متأخر';
            await tx.notification.create({
              data: { userId: st.userId, type: NotificationType.ABSENCE, title: `تنبيه حضور (${label})`, body: `تم تسجيل حالتك (${label}) بتاريخ ${dateStr}` },
            });
            for (const p of st.parents) {
              await tx.notification.create({
                data: { userId: p.parent.userId, type: NotificationType.ABSENCE, title: `تنبيه حضور ابنك (${label})`, body: `تم تسجيل حالة الطالب (${label}) بتاريخ ${dateStr}` },
              });
            }
          }
        }
      }
      return { attendanceId: attendance.id, rate: domainAttendance.getAttendanceRate() };
    });
  }

  public async listAttendance(userId: string, personType: string) {
    if (personType === PersonType.STUDENT) {
      const st = await this.prisma.student.findUnique({ where: { userId } });
      return this.prisma.attendanceRecord.findMany({
        where: { studentId: st?.id ?? '' },
        include: { attendance: { include: { section: { include: { classroom: true } } } }, student: { include: { user: { select: { fullName: true } } } } },
        orderBy: { recordedAt: 'desc' },
      });
    }
    if (personType === PersonType.PARENT) {
      const parent = await this.prisma.parent.findUnique({ where: { userId }, include: { children: true } });
      return this.prisma.attendanceRecord.findMany({
        where: { studentId: { in: parent?.children.map((c) => c.studentId) ?? [] } },
        include: { attendance: { include: { section: { include: { classroom: true } } } }, student: { include: { user: { select: { fullName: true } } } } },
        orderBy: { recordedAt: 'desc' },
      });
    }
    return this.prisma.attendanceRecord.findMany({
      include: { attendance: { include: { section: { include: { classroom: true } } } }, student: { include: { user: { select: { fullName: true } } } } },
      orderBy: { recordedAt: 'desc' },
      take: 50,
    });
  }

  public async recordGrade(userId: string, examId: string, studentId: string, score: number, remarks?: string) {
    const teacher = await this.prisma.teacher.findUnique({ where: { userId } });
    if (!teacher) throw new Error('ممنوع: المدرس فقط يمكنه إدخال أو تعديل الدرجات');

    const exam = await this.prisma.exam.findUniqueOrThrow({ where: { id: examId }, include: { subject: true } });
    const domainGrade = new DomainGrade('g', examId, studentId, score, exam.maxScore, remarks);

    const saved = await this.prisma.grade.upsert({
      where: { examId_studentId: { examId, studentId } },
      update: { score: domainGrade.getScore(), remarks: domainGrade.getRemarks() },
      create: { examId, studentId, score: domainGrade.getScore(), remarks: domainGrade.getRemarks() },
      include: { exam: { include: { subject: true } }, student: { include: { parents: { include: { parent: true } }, user: { select: { fullName: true } } } } },
    });

    // إشعار تلقائي للطالب وولي الأمر برصد الدرجة
    await this.prisma.notification.create({
      data: { userId: saved.student.userId, type: NotificationType.EXAM_RESULT, title: `درجة جديدة: ${exam.subject.name}`, body: `تم رصد درجتك (${score} من ${exam.maxScore}) في ${exam.title}` },
    });
    for (const p of saved.student.parents) {
      await this.prisma.notification.create({
        data: { userId: p.parent.userId, type: NotificationType.EXAM_RESULT, title: `نتيجة ابنك: ${exam.subject.name}`, body: `حصل الطالب على ${score} من ${exam.maxScore} في ${exam.title}` },
      });
    }

    return saved;
  }

  public async listGrades(userId: string, personType: string) {
    if (personType === PersonType.STUDENT) {
      const st = await this.prisma.student.findUnique({ where: { userId } });
      return this.prisma.grade.findMany({
        where: { studentId: st?.id ?? '' },
        include: { exam: { include: { subject: true, classroom: true } }, student: { include: { user: { select: { fullName: true } } } } },
        orderBy: { gradedAt: 'desc' },
      });
    }
    if (personType === PersonType.PARENT) {
      const parent = await this.prisma.parent.findUnique({ where: { userId }, include: { children: true } });
      return this.prisma.grade.findMany({
        where: { studentId: { in: parent?.children.map((c) => c.studentId) ?? [] } },
        include: { exam: { include: { subject: true, classroom: true } }, student: { include: { user: { select: { fullName: true } } } } },
        orderBy: { gradedAt: 'desc' },
      });
    }
    return this.prisma.grade.findMany({
      include: { exam: { include: { subject: true, classroom: true } }, student: { include: { user: { select: { fullName: true } } } } },
      orderBy: { gradedAt: 'desc' },
    });
  }
}
