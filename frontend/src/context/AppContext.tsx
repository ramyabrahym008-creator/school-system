'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  personType: string;
  permissions: string[];
  studentId?: string | null;
  teacherId?: string | null;
  parentId?: string | null;
}

const translations = {
  ar: {
    appName: 'نظام إدارة المدرسة الذكي',
    loginTitle: 'تسجيل الدخول إلى المنصة',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    signIn: 'دخول',
    logout: 'تسجيل الخروج',
    dashboard: 'لوحة التحكم',
    students: 'الطلاب',
    academic: 'الشعب والدرجات',
    finance: 'المالية والرسوم',
    reports: 'التقارير',
    totalStudents: 'إجمالي الطلاب',
    totalTeachers: 'إجمالي المدرسين',
    totalSections: 'الشعب الدراسية',
    attendanceRate: 'نسبة الحضور',
    avgGrade: 'متوسط الدرجات',
    revenue: 'إجمالي الإيرادات',
    debt: 'الديون المستحقة',
    addStudent: 'إضافة طالب جديد',
    searchPlaceholder: 'بحث بالاسم أو الرمز...',
    exportExcel: 'تصدير Excel',
    exportPdf: 'تصدير PDF',
    quickAccounts: 'حسابات تجريبية سريعة (كلمة المرور: Password123!)',
  },
  en: {
    appName: 'Smart School Management',
    loginTitle: 'Sign in to your account',
    username: 'Username',
    password: 'Password',
    signIn: 'Sign In',
    logout: 'Sign Out',
    dashboard: 'Dashboard',
    students: 'Students',
    academic: 'Classes & Grades',
    finance: 'Finance & Fees',
    reports: 'Reports',
    totalStudents: 'Total Students',
    totalTeachers: 'Total Teachers',
    totalSections: 'Class Sections',
    attendanceRate: 'Attendance Rate',
    avgGrade: 'Average Grade',
    revenue: 'Total Revenue',
    debt: 'Outstanding Debt',
    addStudent: 'Add Student',
    searchPlaceholder: 'Search by name or code...',
    exportExcel: 'Export Excel',
    exportPdf: 'Export PDF',
    quickAccounts: 'Quick Demo Accounts (Password: Password123!)',
  },
};

interface AppContextType {
  lang: Lang;
  theme: Theme;
  user: AuthUser | null;
  t: typeof translations.ar;
  toggleLang: () => void;
  toggleTheme: () => void;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('ar');
  const [theme, setTheme] = useState<Theme>('light');
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const savedLang = (localStorage.getItem('school_lang') as Lang) || 'ar';
    const savedTheme = (localStorage.getItem('school_theme') as Theme) || 'light';
    const savedUser = localStorage.getItem('school_user');
    setLang(savedLang);
    setTheme(savedTheme);
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('school_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('school_theme', theme);
  }, [theme]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const setSession = (token: string, u: AuthUser) => {
    localStorage.setItem('school_token', token);
    localStorage.setItem('school_user', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('school_token');
    localStorage.removeItem('school_user');
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ lang, theme, user, t: translations[lang], toggleLang, toggleTheme, setSession, logout }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
