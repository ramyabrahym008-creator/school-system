'use client';
import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Users, BookOpen, Wallet, LogOut, Sun, Moon, Languages,
  GraduationCap, UserCheck, TrendingUp, DollarSign, Plus, Search, Download,
  Archive, CreditCard, Settings, Calendar, Bell, ClipboardCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useApp } from '@/context/AppContext';
import { apiFetch } from '@/lib/api';

type Tab = 'dashboard' | 'students' | 'academic' | 'attendance' | 'timetable' | 'announcements' | 'finance' | 'settings';

export default function HomePage() {
  const { lang, theme, user, toggleLang, toggleTheme, setSession, logout } = useApp();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Password123!');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [schoolCaption, setSchoolCaption] = useState(() => typeof window !== 'undefined' ? (localStorage.getItem('school_caption') || 'أهلاً بكم في العام الدراسي الجديد — معاً نحو التميّز والنجاح') : '');
  const [captionInput, setCaptionInput] = useState('');
  const fmtTime = (t: string) => { if (!t) return ''; const [hs, m] = t.split(':'); const h = parseInt(hs, 10); if (isNaN(h)) return t; const p = h >= 12 ? (lang === 'ar' ? 'م' : 'PM') : (lang === 'ar' ? 'ص' : 'AM'); const h12 = h % 12 === 0 ? 12 : h % 12; return `${String(h12).padStart(2, '0')}:${m} ${p}`; };
  const timeOpts = Array.from({ length: 45 }, (_, i) => { const tot = 7 * 60 + i * 15; const hh = String(Math.floor(tot / 60)).padStart(2, '0'); const mm = String(tot % 60).padStart(2, '0'); return `${hh}:${mm}`; });
  const handleAddSubject = async (e: React.FormEvent) => { e.preventDefault(); if (!newSubjectName.trim()) return; await apiFetch('/academic/subjects', { method: 'POST', body: JSON.stringify({ name: newSubjectName.trim() }) }); setNewSubjectName(''); loadInitialData(); };
  const handleDeleteStudent = async (id: string) => { try { await apiFetch(`/students/${id}/delete`, { method: 'POST' }); setStudents((prev: any[]) => prev.filter((x: any) => x.id !== id)); loadInitialData(); } catch (e: any) { alert(e.message || 'خطأ بالحذف'); } };
  const handleDeleteAnnouncement = async (id: string) => { try { await apiFetch(`/announcements/${id}/delete`, { method: 'POST' }); setAnnouncements((prev: any[]) => prev.filter((x: any) => x.id !== id)); loadInitialData(); } catch (e: any) { alert(e.message || 'خطأ بالحذف'); } };

  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState<any>(null);
  const [school, setSchool] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [structure, setStructure] = useState<any>(null);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const dayLabels: Record<string, string> = { SUNDAY: 'الأحد', MONDAY: 'الإثنين', TUESDAY: 'الثلاثاء', WEDNESDAY: 'الأربعاء', THURSDAY: 'الخميس', FRIDAY: 'الجمعة', SATURDAY: 'السبت' };
  const [invoices, setInvoices] = useState<any[]>([]);
  const [toast, setToast] = useState('');

  // Forms
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    fullName: '', username: '', email: '', phone: '', address: 'بعقوبة',
    gender: 'MALE', dateOfBirth: '2011-01-01', studentCode: '',
  });
  const [newInvoice, setNewInvoice] = useState({ studentId: '', title: 'القسط الدراسي الأول', totalAmount: 500000, discountAmount: 0, dueDate: '2027-01-15' });
  const [gradeForm, setGradeForm] = useState({ examId: '', studentId: '', score: 85, remarks: '' });
  const [schoolForm, setSchoolForm] = useState({ name: '', principalName: '', schoolType: 'PRIVATE' });
  const [attForm, setAttForm] = useState({ sectionId: '', studentId: '', status: 'PRESENT', date: new Date().toISOString().slice(0, 10) });
  const [ttForm, setTtForm] = useState({ sectionId: '', subjectId: '', teacherId: '', weekday: 'SUNDAY', startTime: '08:00', endTime: '08:45', room: 'قاعة 1' });
  const [annForm, setAnnForm] = useState({ title: '', content: '', audience: 'ALL' });

  const showMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadInitialData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [s, struct, anns, notifs] = await Promise.all([
        apiFetch('/dashboard/stats').catch(() => null),
        apiFetch<any>('/academic/structure').catch(() => null),
        apiFetch<any[]>('/announcements').catch(() => []),
        apiFetch<any[]>('/notifications').catch(() => []),
      ]);
      setStats(s);
      setStructure(struct);
      setAnnouncements(anns);
      setNotifications(notifs);

      if (struct?.school) {
        setSchool(struct.school);
        setSchoolForm({ name: struct.school.name, principalName: struct.school.principalName, schoolType: struct.school.schoolType });
      }
      if (struct?.exams?.[0]?.id) setGradeForm((g) => ({ ...g, examId: struct.exams[0].id }));
      const firstSectionId = struct?.classrooms?.[0]?.sections?.[0]?.id || '';
      if (firstSectionId) {
        setAttForm((a) => ({ ...a, sectionId: firstSectionId }));
        setTtForm((t) => ({ ...t, sectionId: firstSectionId }));
      }
      if (struct?.subjects?.[0]?.id) setTtForm((t) => ({ ...t, subjectId: struct.subjects[0].id }));
      if (struct?.teachers?.[0]?.id) setTtForm((t) => ({ ...t, teacherId: struct.teachers[0].id }));

      if (user.permissions.includes('*') || user.permissions.includes('student:read')) {
        const sts = await apiFetch<any[]>('/students');
        setStudents(sts);
        if (sts[0]?.id) {
          setGradeForm((g) => ({ ...g, studentId: sts[0].id }));
          setAttForm((a) => ({ ...a, studentId: sts[0].id }));
        }
      }
      if (user.permissions.includes('*') || user.permissions.includes('grade:read')) setGrades(await apiFetch('/grades'));
      if (user.permissions.includes('*') || user.permissions.includes('attendance:read')) setAttendanceList(await apiFetch('/attendance'));
      if (user.permissions.includes('*') || user.permissions.includes('payment:read')) setInvoices(await apiFetch('/invoices'));
    } catch (e: any) {
      console.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadInitialData(); }, [user]);

  useEffect(() => {
    if (!user || (!user.permissions.includes('*') && !user.permissions.includes('student:read'))) return;
    const timer = setTimeout(async () => {
      try { setStudents(await apiFetch(`/students?search=${encodeURIComponent(search)}`)); } catch {}
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res: any = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      setSession(res.token, res.user);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSchoolSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await apiFetch('/school/settings', { method: 'PATCH', body: JSON.stringify(schoolForm) });
      setSchool(updated);
      if (schoolForm.schoolType === 'PUBLIC' && tab === 'finance') setTab('dashboard');
      showMsg('تم حفظ إعدادات المدرسة بنجاح');
    } catch (err: any) { showMsg(err.message); }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/students', { method: 'POST', body: JSON.stringify(newStudent) });
      setShowAddStudent(false);
      setNewStudent({ fullName: '', username: '', email: '', phone: '', address: 'بعقوبة', gender: 'MALE', dateOfBirth: '2011-01-01', studentCode: '' });
      showMsg('تمت إضافة الطالب بنجاح');
      loadInitialData();
    } catch (err: any) { showMsg(err.message); }
  };

  const handleArchiveStudent = async (id: string) => {
    try {
      await apiFetch(`/students/${id}/archive`, { method: 'PATCH' });
      showMsg('تمت أرشفة الطالب');
      loadInitialData();
    } catch (err: any) { showMsg(err.message); }
  };

  const handleRecordGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/grades', { method: 'POST', body: JSON.stringify(gradeForm) });
      showMsg('تم حفظ الدرجة بنجاح');
      setGrades(await apiFetch('/grades'));
      setStats(await apiFetch('/dashboard/stats'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handleRecordAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/attendance', {
        method: 'POST',
        body: JSON.stringify({ sectionId: attForm.sectionId, date: attForm.date, items: [{ studentId: attForm.studentId, status: attForm.status }] }),
      });
      showMsg('تم تسجيل الحضور بنجاح');
      setAttendanceList(await apiFetch('/attendance'));
      setStats(await apiFetch('/dashboard/stats'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handleAddTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/timetable', { method: 'POST', body: JSON.stringify(ttForm) });
      showMsg('تمت إضافة الحصة إلى الجدول');
      setStructure(await apiFetch('/academic/structure'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/announcements', { method: 'POST', body: JSON.stringify(annForm) });
      setAnnForm({ title: '', content: '', audience: 'ALL' });
      showMsg('تم نشر الإعلان بنجاح');
      setAnnouncements(await apiFetch('/announcements'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvoice.studentId) return;
    try {
      await apiFetch('/invoices', { method: 'POST', body: JSON.stringify(newInvoice) });
      showMsg('تم إصدار الفاتورة بنجاح');
      setInvoices(await apiFetch('/invoices'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handlePayInvoice = async (invoiceId: string, remaining: number) => {
    try {
      await apiFetch(`/invoices/${invoiceId}/pay`, { method: 'POST', body: JSON.stringify({ amount: remaining, method: 'CASH' }) });
      showMsg('تم تسجيل الدفعة وإصدار الإيصال');
      setInvoices(await apiFetch('/invoices'));
      setStats(await apiFetch('/dashboard/stats'));
    } catch (err: any) { showMsg(err.message); }
  };

  const handleDownloadReport = async (format: 'excel' | 'pdf') => {
    const token = localStorage.getItem('school_token');
    const res = await fetch(`http://localhost:4000/api/reports/students?format=${format}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = format === 'excel' ? 'students-report.csv' : 'students-report.html';
    a.click();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8 border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-900 text-white rounded-xl"><GraduationCap className="w-6 h-6" /></div>
              <h1 className="text-xl font-bold">{lang === 'ar' ? 'نظام إدارة المدرسة الذكي' : 'Smart School System'}</h1>
            </div>
            <div className="flex gap-2">
              <button onClick={toggleLang} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800"><Languages className="w-4 h-4" /></button>
              <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">{theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}</button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">{lang === 'ar' ? 'اسم المستخدم' : 'Username'}</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" required />
            </div>
            {authError && <p className="text-sm text-red-600 bg-red-50 p-2.5 rounded-lg">{authError}</p>}
            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl">
              {loading ? '...' : (lang === 'ar' ? 'دخول' : 'Sign In')}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 mb-2">حسابات سريعة (كلمة المرور: Password123!):</p>
            <div className="flex flex-wrap gap-1.5">
              {['superadmin', 'admin', 'teacher1', 'student1', 'parent1'].map((u) => (
                <button key={u} type="button" onClick={() => { setUsername(u); setPassword('Password123!'); }} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 font-medium">{u}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPublicSchool = school?.schoolType === 'PUBLIC';
  const canManageSettings = user.permissions.includes('*') || user.permissions.includes('settings:update');
  const isTeacher = user.personType === 'TEACHER';

  const navItems = [
    { id: 'dashboard', label: lang === 'ar' ? 'لوحة التحكم' : 'Dashboard', icon: LayoutDashboard },
    ...(user.permissions.includes('*') || user.permissions.includes('student:read') ? [{ id: 'students', label: lang === 'ar' ? 'الطلاب' : 'Students', icon: Users }] : []),
    { id: 'academic', label: lang === 'ar' ? 'الصفوف والمواد والدرجات' : 'Classes & Grades', icon: BookOpen },
    { id: 'attendance', label: lang === 'ar' ? 'الحضور والغياب' : 'Attendance', icon: ClipboardCheck },
    { id: 'timetable', label: lang === 'ar' ? 'الجدول الدراسي' : 'Timetable', icon: Calendar },
    { id: 'announcements', label: lang === 'ar' ? `الإشعارات والإعلانات (${notifications.length})` : `Notifications (${notifications.length})`, icon: Bell },
    ...(!isPublicSchool && (user.permissions.includes('*') || user.permissions.includes('payment:read'))
      ? [{ id: 'finance', label: lang === 'ar' ? 'المالية والرسوم' : 'Finance', icon: Wallet }]
      : []),
    ...(canManageSettings ? [{ id: 'settings', label: lang === 'ar' ? 'إعدادات المدرسة' : 'School Settings', icon: Settings }] : []),
  ];

  const chartData = [
    { name: lang === 'ar' ? 'الطلاب' : 'Students', value: stats?.totalStudents ?? 0 },
    { name: lang === 'ar' ? 'المدرسون' : 'Teachers', value: stats?.totalTeachers ?? 0 },
    { name: lang === 'ar' ? 'الصفوف' : 'Classes', value: structure?.classrooms?.length ?? 0 },
  ];

  const allSections = structure?.classrooms?.flatMap((c: any) => c.sections.map((s: any) => ({ ...s, classroomName: c.name }))) ?? [];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <aside className="w-64 bg-blue-950 text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <GraduationCap className="w-8 h-8 text-blue-300 shrink-0" />
            <span className="font-bold text-base leading-tight">{school?.name || 'نظام المدرسة الذكي'}</span>
          </div>
          <p className="text-xs text-blue-300 mb-6 px-1">
            {isPublicSchool ? 'تعليم حكومي (مجاني)' : 'تعليم أهلي (برسوم)'}
          </p>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as Tab)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                    tab === item.id ? 'bg-blue-800 text-white shadow' : 'text-blue-200 hover:bg-blue-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-300 hover:bg-red-950/50">
          <LogOut className="w-5 h-5" />
          <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
        </button>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="font-bold text-base">
                {user.role === 'SCHOOL_ADMIN' ? (school?.principalName || user.fullName) : user.fullName}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100 font-semibold">
                {lang === 'ar' ? ({ SUPER_ADMIN: 'المشرف العام', SCHOOL_ADMIN: 'مدير المدرسة', TEACHER: 'مدرّس', STUDENT: 'طالب', PARENT: 'ولي أمر' }[user.role] || user.role) : user.role}
              </span>
            </div>
            {loading && <span className="text-xs text-blue-600 animate-pulse">جاري التحديث...</span>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleLang} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-semibold">
              <Languages className="w-4 h-4" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {toast && <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow">{toast}</div>}

        <div className="p-6 space-y-6">
          {tab === 'dashboard' && stats && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <div><p className="text-sm text-slate-500">إجمالي الطلاب</p><p className="text-2xl font-bold mt-1">{stats.totalStudents}</p></div>
                  <Users className="w-9 h-9 text-blue-600" />
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <div><p className="text-sm text-slate-500">إجمالي الصفوف</p><p className="text-2xl font-bold mt-1">{structure?.classrooms?.length ?? 12}</p></div>
                  <BookOpen className="w-9 h-9 text-indigo-600" />
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <div><p className="text-sm text-slate-500">نسبة الحضور</p><p className="text-2xl font-bold mt-1">{stats.attendanceRate}%</p></div>
                  <UserCheck className="w-9 h-9 text-emerald-600" />
                </div>
                {!isPublicSchool ? (
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <div><p className="text-sm text-slate-500">إجمالي الإيرادات</p><p className="text-2xl font-bold mt-1">{stats.totalRevenue.toLocaleString()}</p></div>
                    <DollarSign className="w-9 h-9 text-amber-600" />
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <div><p className="text-sm text-slate-500">متوسط الدرجات</p><p className="text-2xl font-bold mt-1">{stats.avgGrade}%</p></div>
                    <TrendingUp className="w-9 h-9 text-amber-600" />
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-l from-blue-900 to-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-4"><div className="text-2xl font-bold">{school?.name || 'المدرسة الذكية'}</div><p className="text-blue-100 text-base leading-relaxed">{schoolCaption}</p>{['SCHOOL_ADMIN','SUPER_ADMIN'].includes(user.role) && (<form onSubmit={(e) => { e.preventDefault(); if (!captionInput.trim()) return; setSchoolCaption(captionInput.trim()); localStorage.setItem('school_caption', captionInput.trim()); setCaptionInput(''); }} className="flex gap-2 pt-2"><input value={captionInput} onChange={(e) => setCaptionInput(e.target.value)} placeholder="اكتب كابشن أو كلمة المدير..." className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-blue-200 text-sm" /><button type="submit" className="px-4 py-2 bg-white text-blue-900 rounded-lg text-sm font-bold">حفظ</button></form>)}</div>
            </>
          )}

          {tab === 'students' && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap gap-3 justify-between items-center">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 absolute top-3 right-3 text-slate-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الرمز..." className="w-full pr-9 pl-4 py-2 rounded-xl border dark:bg-slate-800 text-sm" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {(user.permissions.includes('*') || user.permissions.includes('report:export')) && (
                    <>
                      <button onClick={() => handleDownloadReport('excel')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"><Download className="w-4 h-4" /> Excel</button>
                      <button onClick={() => handleDownloadReport('pdf')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-700 text-white text-sm font-semibold"><Download className="w-4 h-4" /> PDF</button>
                    </>
                  )}
                  {(user.permissions.includes('*') || user.permissions.includes('student:create')) && (
                    <button onClick={() => setShowAddStudent(!showAddStudent)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 text-white text-sm font-semibold"><Plus className="w-4 h-4" /> إضافة طالب</button>
                  )}
                </div>
              </div>

              {showAddStudent && (
                <form onSubmit={handleAddStudent} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                  <input placeholder="الاسم الكامل" value={newStudent.fullName} onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  <input placeholder="اسم المستخدم" value={newStudent.username} onChange={(e) => setNewStudent({ ...newStudent, username: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  <input placeholder="الرمز (STU-002)" value={newStudent.studentCode} onChange={(e) => setNewStudent({ ...newStudent, studentCode: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  <input placeholder="البريد الإلكتروني" type="email" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  <input placeholder="الهاتف" value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold">حفظ الطالب</button>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="py-3 px-3 text-start">الرمز</th><th className="py-3 px-3 text-start">الاسم</th><th className="py-3 px-3 text-start">البريد</th><th className="py-3 px-3 text-start">الحالة</th><th className="py-3 px-3 text-start">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((st) => (
                      <tr key={st.id} className="border-b border-slate-100 dark:border-slate-800/60">
                        <td className="py-3 px-3 font-mono">{st.studentCode}</td>
                        <td className="py-3 px-3 font-semibold">{st.user?.fullName}</td>
                        <td className="py-3 px-3 text-slate-500">{st.user?.email}</td>
                        <td className="py-3 px-3"><span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">{st.status}</span></td>
                        <td className="py-3 px-3">
                          {(user.permissions.includes('*') || user.permissions.includes('student:archive')) && st.status === 'ACTIVE' && (
                            <button onClick={() => handleArchiveStudent(st.id)} className="text-amber-600 hover:underline flex items-center gap-1 text-xs"><Archive className="w-3.5 h-3.5" /> أرشفة</button>
                          )}
                        {['SCHOOL_ADMIN','SUPER_ADMIN'].includes(user.role) && <button onClick={() => handleDeleteStudent(st.id)} className="px-2.5 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold hover:bg-red-200">حذف</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'academic' && structure && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold mb-4">جميع الصفوف الدراسية </h3>
                  <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                    {structure.classrooms.map((c: any) => (
                      <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-semibold">{c.name}</div>
                    ))}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold mb-4">المواد الدراسية </h3>
              {['SCHOOL_ADMIN','SUPER_ADMIN'].includes(user.role) && (<form onSubmit={handleAddSubject} className="flex gap-2 mb-3"><input value={newSubjectName} onChange={(e) => setNewSubjectName(e.target.value)} placeholder="اسم المادة الجديدة..." className="flex-1 px-3 py-1.5 rounded-lg border dark:bg-slate-800 text-sm" required /><button type="submit" className="px-3 py-1.5 bg-blue-900 text-white rounded-lg text-sm font-bold">إضافة مادة</button></form>)}
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {structure.subjects.map((sub: any) => (
                      <div key={sub.id} className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">
                        <span className="font-semibold">{sub.name}</span>
                        
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold">الدرجات والنتائج</h3>
                  {!isTeacher && <span className="text-xs px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">للعرض فقط — المدرس وحده يمكنه تعديل الدرجات</span>}
                </div>

                {isTeacher && (
                  <form onSubmit={handleRecordGrade} className="flex flex-wrap gap-3 items-end p-4 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700">
                    <div>
                      <label className="block text-xs mb-1">الامتحان</label>
                      <select value={gradeForm.examId} onChange={(e) => setGradeForm({ ...gradeForm, examId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                        {structure.exams.map((ex: any) => <option key={ex.id} value={ex.id}>{ex.title}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs mb-1">الطالب</label>
                      <select value={gradeForm.studentId} onChange={(e) => setGradeForm({ ...gradeForm, studentId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                        {students.map((st) => <option key={st.id} value={st.id}>{st.user?.fullName}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs mb-1">الدرجة (من 100)</label>
                      <input type="number" min={0} max={100} value={gradeForm.score} onChange={(e) => setGradeForm({ ...gradeForm, score: Number(e.target.value) })} className="w-28 px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">حفظ / تعديل الدرجة</button>
                  </form>
                )}

                <div className="space-y-2">
                  {grades.length === 0 ? <p className="text-sm text-slate-500">لا توجد درجات مسجلة بعد.</p> : grades.map((g) => (
                    <div key={g.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">
                      <span><strong>{g.student?.user?.fullName}</strong> — {g.exam?.subject?.name} ({g.exam?.title})</span>
                      <span className="font-bold text-blue-900 dark:text-blue-300">{g.score} / {g.exam?.maxScore}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'attendance' && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
              <h3 className="font-bold text-lg">سجل الحضور والغياب اليومي</h3>
              {(['SCHOOL_ADMIN','SUPER_ADMIN','TEACHER'].includes(user.role) || user.permissions.includes('*') || user.permissions.includes('attendance:create')) && (
                <form onSubmit={handleRecordAttendance} className="flex flex-wrap gap-3 items-end p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <div>
                    <label className="block text-xs mb-1">الصف والشعبة</label>
                    <select value={attForm.sectionId} onChange={(e) => setAttForm({ ...attForm, sectionId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                      {allSections.map((s: any) => <option key={s.id} value={s.id}>{s.classroomName} - {s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">الطالب</label>
                    <select value={attForm.studentId} onChange={(e) => setAttForm({ ...attForm, studentId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                      {students.map((st) => <option key={st.id} value={st.id}>{st.user?.fullName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">الحالة</label>
                    <select value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm">
                      <option value="PRESENT">حاضر (Present)</option>
                      <option value="ABSENT">غائب (Absent)</option>
                      <option value="LATE">متأخر (Late)</option>
                      <option value="EXCUSED">بعذر (Excused)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">التاريخ</label>
                    <input type="date" value={attForm.date} onChange={(e) => setAttForm({ ...attForm, date: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required />
                  </div>
                  <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">تسجيل الحضور</button>
                </form>
              )}

              <div className="space-y-2">
                {attendanceList.length === 0 ? <p className="text-sm text-slate-500">لا توجد سجلات حضور مسجلة بعد.</p> : attendanceList.map((r) => (
                  <div key={r.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">
                    <span><strong>{r.student?.user?.fullName}</strong> — {r.attendance?.section?.classroom?.name} ({new Date(r.attendance?.date).toLocaleDateString('ar-IQ')})</span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900">{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'timetable' && structure && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
              <h3 className="font-bold text-lg">الجدول الدراسي الأسبوعي</h3>
              {(user.permissions.includes('*') || user.permissions.includes('timetable:create')) && (
                <form onSubmit={handleAddTimetable} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <select value={ttForm.sectionId} onChange={(e) => setTtForm({ ...ttForm, sectionId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                    {allSections.map((s: any) => <option key={s.id} value={s.id}>{s.classroomName}</option>)}
                  </select>
                  <select value={ttForm.subjectId} onChange={(e) => setTtForm({ ...ttForm, subjectId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                    {structure.subjects.map((sub: any) => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                  </select>
                  <select value={ttForm.teacherId} onChange={(e) => setTtForm({ ...ttForm, teacherId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required>
                    {structure.teachers.map((tc: any) => <option key={tc.id} value={tc.id}>{tc.user?.fullName}</option>)}
                  </select>
                  <select value={ttForm.weekday} onChange={(e) => setTtForm({ ...ttForm, weekday: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm">
                    {['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'].map((d) => <option key={d} value={d}>{dayLabels[d]}</option>)}
                  </select>
                  <select value={ttForm.startTime} onChange={(e) => setTtForm({ ...ttForm, startTime: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm">{timeOpts.map((t) => <option key={t} value={t}>{fmtTime(t)}</option>)}</select>
                  <select value={ttForm.endTime} onChange={(e) => setTtForm({ ...ttForm, endTime: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm">{timeOpts.map((t) => <option key={t} value={t}>{fmtTime(t)}</option>)}</select>
                  <input placeholder="القاعة" value={ttForm.room} onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required />
                  <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">إضافة حصة</button>
                </form>
              )}

              <div className="space-y-2">
                {structure.timetable.length === 0 ? <p className="text-sm text-slate-500">لا توجد حصص مضافة بعد.</p> : structure.timetable.map((slot: any) => (
                  <div key={slot.id} className="flex flex-wrap justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">
                    <span><strong>{dayLabels[slot.weekday] || slot.weekday}</strong> ({fmtTime(slot.startTime)} - {fmtTime(slot.endTime)}) — {slot.subject?.name}</span>
                    <span className="text-xs text-slate-500">{slot.section?.classroom?.name} | {slot.teacher?.user?.fullName} | {slot.room}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'announcements' && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
              <h3 className="font-bold text-lg">إشعاراتي الخاصة</h3>              <div className="space-y-2">{notifications.length === 0 ? <p className="text-sm text-slate-500">لا توجد إشعارات خاصة بك حالياً.</p> : notifications.map((n) => (<div key={n.id} className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm"><strong className="text-amber-900 dark:text-amber-300">{n.title}</strong><p className="mt-0.5">{n.body}</p></div>))}</div>              <h3 className="font-bold text-lg pt-2">الإعلانات العامة</h3>
              {(user.permissions.includes('*') || user.permissions.includes('notification:create')) && (
                <form onSubmit={handleAddAnnouncement} className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <input placeholder="عنوان الإعلان" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" required />
                  <textarea placeholder="تفاصيل الإعلان..." value={annForm.content} onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-900 text-sm" rows={2} required />
                  <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">نشر الإعلان</button>
                </form>
              )}

              <div className="space-y-3">
                {announcements.length === 0 ? <p className="text-sm text-slate-500">لا توجد إعلانات حالياً.</p> : announcements.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    <h4 className="font-bold text-blue-900 dark:text-blue-300">{a.title}</h4>
                    <p className="text-sm mt-1">{a.content}</p>
                    <span className="text-xs text-slate-400 mt-2 block">{new Date(a.createdAt).toLocaleString('ar-IQ')}</span>
                    {['SCHOOL_ADMIN','SUPER_ADMIN','TEACHER'].includes(user.role) && <button onClick={() => handleDeleteAnnouncement(a.id)} className="mt-2 px-2.5 py-1 bg-red-100 text-red-700 rounded-lg text-xs font-bold hover:bg-red-200">حذف</button>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'finance' && !isPublicSchool && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
              {(user.permissions.includes('*') || user.permissions.includes('payment:create')) && (
                <form onSubmit={handleCreateInvoice} className="flex flex-wrap gap-3 items-end p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <div>
                    <label className="block text-xs mb-1">الطالب</label>
                    <select value={newInvoice.studentId} onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required>
                      <option value="">اختر طالباً</option>
                      {students.map((s) => <option key={s.id} value={s.id}>{s.user?.fullName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">المبلغ</label>
                    <input type="number" value={newInvoice.totalAmount} onChange={(e) => setNewInvoice({ ...newInvoice, totalAmount: Number(e.target.value) })} className="px-3 py-2 rounded-lg border dark:bg-slate-900" required />
                  </div>
                  <button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold text-sm">إصدار فاتورة</button>
                </form>
              )}

              <div className="space-y-3">
                {invoices.map((inv) => {
                  const net = inv.totalAmount - inv.discountAmount;
                  const remaining = net - inv.paidAmount;
                  return (
                    <div key={inv.id} className="flex flex-wrap justify-between items-center p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                      <div>
                        <p className="font-bold">{inv.title} — {inv.student?.user?.fullName}</p>
                        <p className="text-xs text-slate-500">الصافي: {net.toLocaleString()} | المدفوع: {inv.paidAmount.toLocaleString()} | المتبقي: {remaining.toLocaleString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900">{lang === 'ar' ? ({ PAID: 'مدفوعة', PENDING: 'قيد الانتظار', PARTIAL: 'مدفوعة جزئياً', OVERDUE: 'متأخرة' }[inv.status as string] || inv.status) : inv.status}</span>
                        {remaining > 0 && (user.permissions.includes('*') || user.permissions.includes('payment:create')) && (
                          <button onClick={() => handlePayInvoice(inv.id, remaining)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                            <CreditCard className="w-3.5 h-3.5" /> تسديد نقدي
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'settings' && canManageSettings && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl">
              <h3 className="font-bold text-lg mb-4">إعدادات المدرسة ونوع التعليم</h3>
              <form onSubmit={handleSaveSchoolSettings} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">اسم المدرسة</label>
                  <input value={schoolForm.name} onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })} className="w-full px-4 py-2 rounded-xl border dark:bg-slate-800" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">اسم مدير المدرسة</label>
                  <input value={schoolForm.principalName} onChange={(e) => setSchoolForm({ ...schoolForm, principalName: e.target.value })} className="w-full px-4 py-2 rounded-xl border dark:bg-slate-800" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">نوع التعليم</label>
                  <select value={schoolForm.schoolType} onChange={(e) => setSchoolForm({ ...schoolForm, schoolType: e.target.value })} className="w-full px-4 py-2 rounded-xl border dark:bg-slate-800">
                    <option value="PRIVATE">أهلي (برسوم دراسية)</option>
                    <option value="PUBLIC">حكومي (تعليم مجاني — إخفاء خانة المالية)</option>
                  </select>
                </div>
                <button type="submit" className="px-6 py-2.5 bg-blue-900 text-white font-bold rounded-xl">حفظ الإعدادات</button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
