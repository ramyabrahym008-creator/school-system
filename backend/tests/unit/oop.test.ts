import { describe, it, expect } from 'vitest';
import { Gender, StudentStatus, PaymentMethodType, AttendanceStatus } from '../../src/domain/enums';
import { Role } from '../../src/domain/entities/Role';
import { Student } from '../../src/domain/entities/Student';
import { Teacher } from '../../src/domain/entities/Teacher';
import { Grade } from '../../src/domain/entities/Grade';
import { Invoice, Payment } from '../../src/domain/entities/Finance';
import { ClassSection } from '../../src/domain/entities/AcademicStructure';
import { Attendance, AttendanceRecord } from '../../src/domain/entities/Attendance';
import { CashPaymentMethod, CardPaymentMethod } from '../../src/infrastructure/payments/PaymentStrategies';

describe('School Management System - OOP Principles', () => {
  const studentRole = new Role({ id: 'r1', name: 'STUDENT', permissions: ['grade:read'] });
  const teacherRole = new Role({ id: 'r2', name: 'TEACHER', permissions: ['grade:update', 'attendance:create'] });

  it('1. Inheritance & Polymorphism: Student & Teacher override getProfileSummary()', () => {
    const student = new Student({
      id: 'u1',
      fullName: 'علي حسين',
      dateOfBirth: new Date('2010-05-01'),
      gender: Gender.MALE,
      address: 'بعقوبة',
      phone: '07701234567',
      email: 'ali@school.iq',
      username: 'ali2010',
      passwordHash: 'hashed_1234567890',
      role: studentRole,
      studentCode: 'STU-001',
    });

    const teacher = new Teacher({
      id: 'u2',
      fullName: 'أحمد كريم',
      dateOfBirth: new Date('1988-03-10'),
      gender: Gender.MALE,
      address: 'بغداد',
      phone: '07709998877',
      email: 'ahmad@school.iq',
      username: 'ahmad88',
      passwordHash: 'hashed_1234567890',
      role: teacherRole,
      employeeCode: 'TCH-010',
      specialization: 'رياضيات',
    });

    expect(student.getProfileSummary()).toContain('طالب:');
    expect(teacher.getProfileSummary()).toContain('مدرس:');
    expect(student.hasPermission('grade:read')).toBe(true);
    expect(student.hasPermission('grade:update')).toBe(false);
  });

  it('2. Encapsulation: rejects invalid grade & negative payment', () => {
    expect(() => new Grade('g1', 'e1', 'u1', 120, 100)).toThrow();
    expect(() => new Grade('g1', 'e1', 'u1', -5, 100)).toThrow();
    expect(() => new Payment('p1', -500, PaymentMethodType.CASH, 'REC-1')).toThrow();
  });

  it('3. Composition & Encapsulation: Invoice tracks payments and prevents overpayment', () => {
    const invoice = new Invoice('inv1', 'u1', 1000, 100);
    expect(invoice.getNetAmount()).toBe(900);

    invoice.applyPayment(new Payment('p1', 400, PaymentMethodType.CASH, 'REC-1'));
    expect(invoice.getRemainingBalance()).toBe(500);

    expect(() => invoice.applyPayment(new Payment('p2', 600, PaymentMethodType.CASH, 'REC-2'))).toThrow();
  });

  it('4. Aggregation & Composition: Section capacity and Attendance rate', () => {
    const section = new ClassSection('sec1', 'أ', 1);
    section.enrollStudent('u1');
    expect(() => section.enrollStudent('u2')).toThrow();

    const attendance = new Attendance('att1', new Date(), 'sec1');
    attendance.addRecord(new AttendanceRecord('ar1', 'u1', AttendanceStatus.PRESENT));
    expect(attendance.getAttendanceRate()).toBe(100);
  });

  it('5. Abstraction & Polymorphism: Payment strategies share IPaymentMethod', async () => {
    const cash = new CashPaymentMethod();
    const card = new CardPaymentMethod('4242');

    const res1 = await cash.processPayment(500);
    const res2 = await card.processPayment(500);

    expect(res1.success).toBe(true);
    expect(res2.success).toBe(true);
    expect(res1.transactionRef).toContain('CASH-');
    expect(res2.transactionRef).toContain('CARD-4242');
  });
});
