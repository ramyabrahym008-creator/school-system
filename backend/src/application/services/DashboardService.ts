import { PrismaClient, AttendanceStatus } from '@prisma/client';

export class DashboardService {
  constructor(private readonly prisma: PrismaClient) {}

  public async getStats() {
    const [totalStudents, totalTeachers, totalSections, grades, attendanceRecords, invoices] = await Promise.all([
      this.prisma.student.count({ where: { status: 'ACTIVE' } }),
      this.prisma.teacher.count(),
      this.prisma.classSection.count(),
      this.prisma.grade.findMany({ include: { exam: true } }),
      this.prisma.attendanceRecord.findMany(),
      this.prisma.invoice.findMany(),
    ]);

    const avgGrade = grades.length
      ? Number((grades.reduce((s, g) => s + (g.score / g.exam.maxScore) * 100, 0) / grades.length).toFixed(1))
      : 0;

    const presentCount = attendanceRecords.filter((r) => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE).length;
    const attendanceRate = attendanceRecords.length
      ? Number(((presentCount / attendanceRecords.length) * 100).toFixed(1))
      : 100;

    const totalRevenue = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const totalDebt = invoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.discountAmount - i.paidAmount), 0);

    return {
      totalStudents,
      totalTeachers,
      totalSections,
      avgGrade,
      attendanceRate,
      totalRevenue,
      totalDebt,
    };
  }
}
