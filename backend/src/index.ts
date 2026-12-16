import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { DatabaseConnection } from './infrastructure/database/prismaClient';
import { PasswordHasher } from './infrastructure/security/PasswordHasher';
import { JwtService } from './infrastructure/security/JwtService';
import { AuthService } from './application/services/AuthService';
import { StudentService } from './application/services/StudentService';
import { AcademicService } from './application/services/AcademicService';
import { FinanceService } from './application/services/FinanceService';
import { DashboardService } from './application/services/DashboardService';
import { authenticate, authorize, AuthenticatedRequest } from './presentation/middlewares/authMiddleware';
import { ExcelCsvReportGenerator, PdfHtmlReportGenerator } from './infrastructure/reports/ReportGenerators';

const app = express();
app.use(cors());
app.use(express.json());

const prisma = DatabaseConnection.getInstance();
const hasher = new PasswordHasher();
const jwtService = new JwtService();

const authService = new AuthService(prisma, hasher, jwtService);
const studentService = new StudentService(prisma, hasher);
const academicService = new AcademicService(prisma);
const financeService = new FinanceService(prisma);
const dashboardService = new DashboardService(prisma);

app.get('/api/health', (_req, res) => res.json({ status: 'OK' }));

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    res.json(await authService.login(username, password));
  } catch (err: unknown) {
    res.status(401).json({ error: (err as Error).message });
  }
});

app.get('/api/school/settings', authenticate(jwtService), async (_req, res) => {
  try { res.json(await prisma.school.findFirst()); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.patch('/api/school/settings', authenticate(jwtService), authorize('settings:update'), async (req, res) => {
  try {
    const school = await prisma.school.findFirstOrThrow();
    const { name, schoolType, principalName } = req.body;
    res.json(await prisma.school.update({
      where: { id: school.id },
      data: { ...(name ? { name } : {}), ...(schoolType ? { schoolType } : {}), ...(principalName ? { principalName } : {}) },
    }));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/dashboard/stats', authenticate(jwtService), async (_req, res) => {
  try { res.json(await dashboardService.getStats()); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.get('/api/students', authenticate(jwtService), authorize('student:read'), async (req, res) => {
  try { res.json(await studentService.listStudents(req.query.search as string | undefined, req.query.sectionId as string | undefined)); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.post('/api/students', authenticate(jwtService), authorize('student:create'), async (req, res) => {
  try { res.status(201).json(await studentService.createStudent(req.body)); }
  catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.patch('/api/students/:id/archive', authenticate(jwtService), authorize('student:archive'), async (req, res) => {
  try { res.json(await studentService.archiveStudent(req.params.id)); }
  catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/academic/structure', authenticate(jwtService), async (_req, res) => {
  try { res.json(await academicService.getStructure()); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message });

app.post('/api/academic/subjects', authenticate, async (req: any, res: any) => {
  try {
    if (!['SCHOOL_ADMIN', 'SUPER_ADMIN'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Name required' });
    const code = 'SUB-' + Date.now().toString().slice(-5);
    const sub = await prisma.subject.create({ data: { name: name.trim(), code, gradeLevel: 1 } });
    res.status(201).json(sub);
  } catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});
 }
});

app.post('/api/timetable', authenticate(jwtService), authorize('timetable:create'), async (req, res) => {
  try { res.status(201).json(await academicService.addTimetableSlot(req.body)); }
  catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/attendance', authenticate(jwtService), authorize('attendance:read'), async (req: AuthenticatedRequest, res) => {
  try { res.json(await academicService.listAttendance(req.user!.userId, req.user!.personType)); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.post('/api/attendance', authenticate(jwtService), ((req: any, res: any, next: any) => ['SCHOOL_ADMIN','SUPER_ADMIN','TEACHER'].includes(req.user?.role) ? next() : res.status(403).json({ error: 'Forbidden' })), async (req, res) => {
  try {
    const { sectionId, date, items } = req.body;
    res.json(await academicService.recordAttendance(sectionId, date, items));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/grades', authenticate(jwtService), authorize('grade:read'), async (req: AuthenticatedRequest, res) => {
  try { res.json(await academicService.listGrades(req.user!.userId, req.user!.personType)); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.post('/api/grades', authenticate(jwtService), authorize('grade:create'), async (req: AuthenticatedRequest, res) => {
  try {
    if (req.user?.personType !== 'TEACHER') {
      res.status(403).json({ error: 'ممنوع: المدرس وحده يمكنه تعديل وإدخال الدرجات' });
      return;
    }
    const { examId, studentId, score, remarks } = req.body;
    res.status(201).json(await academicService.recordGrade(req.user.userId, examId, studentId, Number(score), remarks));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/notifications', authenticate(jwtService), async (req: AuthenticatedRequest, res) => {
  try { res.json(await prisma.notification.findMany({ where: { userId: req.user!.userId }, orderBy: { createdAt: 'desc' } })); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.get('/api/announcements', authenticate(jwtService), async (_req, res) => {
  try { res.json(await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } })); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message });

app.post('/api/announcements/:id/delete', authenticate, async (req: any, res: any) => {
  try {
    if (!['SCHOOL_ADMIN','SUPER_ADMIN','TEACHER'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    await (prisma as any).announcement.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (e: unknown) { res.status(500).json({ error: (e as Error).message }); }
});
app.post('/api/students/:id/delete', authenticate, async (req: any, res: any) => {
  try {
    if (!['SCHOOL_ADMIN','SUPER_ADMIN'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    const p = prisma as any;
    const st = await p.student.findUnique({ where: { id: req.params.id } });
    if (!st) return res.status(404).json({ error: 'Not found' });
    await p.grade?.deleteMany({ where: { studentId: st.id } }).catch(() => {});
    await p.attendanceRecord?.deleteMany({ where: { studentId: st.id } }).catch(() => {});
    await p.payment?.deleteMany({ where: { invoice: { studentId: st.id } } }).catch(() => {});
    await p.invoice?.deleteMany({ where: { studentId: st.id } }).catch(() => {});
    await p.student.delete({ where: { id: st.id } });
    if (st.userId) await p.user.delete({ where: { id: st.userId } }).catch(() => {});
    res.json({ ok: true });
  } catch (e: unknown) { res.status(500).json({ error: (e as Error).message }); }
});
 }
});

app.post('/api/announcements', authenticate(jwtService), authorize('notification:create'), async (req, res) => {
  try {
    const { title, content, audience } = req.body;
    res.status(201).json(await prisma.announcement.create({ data: { title, content, audience: audience || 'ALL' } }));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/invoices', authenticate(jwtService), authorize('payment:read'), async (req: AuthenticatedRequest, res) => {
  try { res.json(await financeService.listInvoices(req.user!.userId, req.user!.personType)); }
  catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

app.post('/api/invoices', authenticate(jwtService), authorize('payment:create'), async (req, res) => {
  try {
    const { studentId, title, totalAmount, discountAmount, dueDate } = req.body;
    res.status(201).json(await financeService.createInvoice(studentId, title, Number(totalAmount), Number(discountAmount || 0), dueDate));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.post('/api/invoices/:id/pay', authenticate(jwtService), authorize('payment:create'), async (req, res) => {
  try {
    const { amount, method, detail } = req.body;
    res.json(await financeService.payInvoice(req.params.id, Number(amount), method, detail));
  } catch (err: unknown) { res.status(400).json({ error: (err as Error).message }); }
});

app.get('/api/reports/students', authenticate(jwtService), authorize('report:export'), async (req, res) => {
  try {
    const format = req.query.format === 'pdf' ? 'pdf' : 'excel';
    const students = await studentService.listStudents();
    const generator = format === 'pdf' ? new PdfHtmlReportGenerator() : new ExcelCsvReportGenerator();
    const report = generator.generate(
      'تقرير الطلاب',
      ['الرمز', 'الاسم الكامل', 'البريد', 'الهاتف', 'الحالة'],
      students.map((s) => [s.studentCode, s.user.fullName, s.user.email, s.user.phone, s.status])
    );
    res.setHeader('Content-Type', report.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(report.filename)}"`);
    res.send(report.content);
  } catch (err: unknown) { res.status(500).json({ error: (err as Error).message }); }
});

const PORT = process.env.PORT || 4000;
const server = process.env.VERCEL ? null : app.listen(PORT, () => console.log(`Smart School Backend running on http://localhost:${PORT}`));

process.on('SIGINT', async () => {
  await DatabaseConnection.dispose();
  server?.close();
  process.exit(0);
});

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'Smart School Backend' }));
export default app;
