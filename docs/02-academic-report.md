# التوثيق الأكاديمي — نظام إدارة المدرسة الذكي (Smart School Management System)

## 1. وصف المشروع ومعماريته
تطبيق ويب متكامل لإدارة العمليات الإدارية والأكاديمية والمالية في المدارس وفق معمارية **Layered Clean OOP Architecture** التي تفصل بين:
- **طبقة العرض (Presentation Layer)**: `frontend/` (Next.js + TypeScript + Tailwind CSS + Recharts) و`backend/src/index.ts` (Express REST API + RBAC Middlewares).
- **طبقة التطبيق والخدمات (Application Layer)**: `backend/src/application/services/` (`AuthService`, `StudentService`, `AcademicService`, `FinanceService`, `DashboardService`) وتعتمد على حقن التبعيات (Dependency Injection).
- **طبقة النطاق (Domain Layer — Core OOP)**: `backend/src/domain/` تحتوي على الكيانات والواجهات والثوابت.
- **طبقة البنية التحتية (Infrastructure Layer)**: `backend/src/infrastructure/` (Prisma ORM + PostgreSQL/Supabase + Bcrypt + JWT + Payment/Report/Notification Strategies).

---

## 2. تطبيق مبادئ OOP الأربعة مع أمثلة حقيقية من الكود

### أولاً: التغليف (Encapsulation)
حماية الحقول الحساسة بـ `private` و`protected` ومنع التعديل المباشر إلا عبر دوال تحقق (Validation):
- **`Grade.ts`**: الخاصية `private _score` لا تُعدّل إلا عبر `setScore()` التي ترفض أي درجة خارج `[0, maxScore]`.
- **`Finance.ts`**: فئة `Payment` ترفض أي مبلغ `<= 0`، وفئة `Invoice.applyPayment()` تمنع تجاوز المبلغ المتبقي وتحدّث الحالة تلقائياً.
- **`Person.ts`**: التحقق من صحة البريد الإلكتروني ورقم الهاتف والاسم داخل الـ `constructor` و`setters`.

### ثانياً: الوراثة (Inheritance)
تسلسل هرمي واضح يمنع تكرار الكود:
- الفئة المجردة `Person` (`backend/src/domain/entities/Person.ts`) تحتوي على الخصائص المشتركة (`id`, `fullName`, `dateOfBirth`, `gender`, `address`, `phone`, `email`).
- ترث منها الفئة المجردة `User` (`User.ts`) وتضيف (`username`, `passwordHash`, `isActive`, `role`).
- ترث من `User` أربع فئات متخصصة: `Student`, `Teacher`, `Parent`, `Administrator`.

### ثالثاً: تعدد الأشكال (Polymorphism)
- **Method Overriding**: الدالتان `getProfileSummary()` و`getPersonType()` تُعرّفان بشكل مختلف في كل من `Student`, `Teacher`, `Parent`, `Administrator`.
- **Interface Polymorphism**:
  - `IPaymentMethod`: ثلاث استراتيجيات (`CashPaymentMethod`, `CardPaymentMethod`, `BankTransferPaymentMethod`).
  - `IReportGenerator`: مولدان (`ExcelCsvReportGenerator`, `PdfHtmlReportGenerator`).
  - `INotificationChannel`: قناتان (`InAppNotificationChannel`, `EmailNotificationChannel`).

### رابعاً: التجريد (Abstraction)
- الفئات المجردة `Person` و`User` لا يمكن إنشاء كائن مباشر منها (`abstract class`).
- الواجهات `IRepository<T>`, `IPaymentMethod`, `IReportGenerator`, `INotificationChannel` تفصل العقد البرمجي عن تفاصيل التنفيذ.

---

## 3. العلاقات بين الكائنات (Object Relationships)
- **Composition (`*--`)**: `School` يمتلك `Classroom`، `Classroom` يمتلك `ClassSection`، `Attendance` يمتلك `AttendanceRecord`، `Invoice` يمتلك `Payment`.
- **Aggregation (`o--`)**: `ClassSection` يضم `Student` (مع التحقق من الطاقة الاستيعابية `hasCapacity()`).
- **Association (`-->`)**: `User` يرتبط بـ `Role`، و`Parent` يرتبط بـ `Student` عبر `ParentStudent`.

---

## 4. تطبيق مبادئ SOLID
- **S (Single Responsibility)**: فصل التحقق في الكيانات عن منطق المعاملات في `Services` وعن مسارات HTTP في `index.ts`.
- **O (Open/Closed)**: يمكن إضافة طريقة دفع جديدة أو صيغة تقرير جديدة بإنشاء كلاس يطبق `IPaymentMethod` أو `IReportGenerator` دون تعديل `FinanceService` أو المسارات.
- **L (Liskov Substitution)**: أي كائن من `Student` أو `Teacher` أو `Parent` يعمل بسلاسة مكان `User` أو `Person`.
- **I (Interface Segregation)**: واجهات صغيرة ومحددة (`IPaymentMethod`, `IReportGenerator`, `INotificationChannel`).
- **D (Dependency Inversion)**: الخدمات (`AuthService`, `StudentService`) تستقبل `PrismaClient`, `PasswordHasher`, `JwtService` عبر Constructor Injection.

---

## 5. دليل التشغيل والاختبار
1. تشغيل اختبارات الوحدات (OOP Unit Tests): `cd backend` ثم `npx vitest run`
2. تشغيل الخادم الخلفي: `cd backend` ثم `npx tsx src\index.ts` (يعمل على `http://localhost:4000`)
3. تشغيل الواجهة الأمامية: `cd frontend` ثم `npm run dev` (يعمل على `http://localhost:3000`)
4. الحسابات الافتراضية (كلمة المرور للجميع `Password123!`): `superadmin`, `admin`, `teacher1`, `student1`, `parent1`.
