# وثيقة تحليل المتطلبات والصلاحيات (RBAC & Ownership Rules)

## 1. الأدوار الخمسة (User Roles)
1. **مدير النظام (Super Admin)**: التحكم الكامل بالمنصة، الإعدادات العامة، إدارة الأدوار والصلاحيات، إنشاء حسابات المديرين والمدرسين، الاطلاع على جميع التقارير وسجلات التدقيق.
2. **مدير المدرسة (School Admin)**: إدارة الطلاب، المدرسين، الصفوف والشعب، المواد، الحضور، الامتحانات والدرجات، الجداول، الرسوم المالية، والتقارير.
3. **المدرس (Teacher)**: عرض الصفوف المسندة إليه، تسجيل الحضور، إدخال درجات مواده، عرض جدوله، وإرسال الملاحظات والإعلانات لطلابه.
4. **الطالب (Student)**: عرض ملفه الشخصي، جدوله، حضوره، درجاته، الإعلانات، ورسومه (قراءة فقط).
5. **ولي الأمر (Parent)**: متابعة بيانات أبنائه المرتبطين به فقط (الحضور، الدرجات، الملاحظات، الرسوم والمدفوعات، الإشعارات).

## 2. اصطلاح تسمية الصلاحيات (`resource:action`)
- **Resources**: `student`, `teacher`, `class`, `subject`, `attendance`, `exam`, `grade`, `timetable`, `payment`, `notification`, `report`, `user`, `settings`
- **Actions**: `create`, `read`, `update`, `delete`, `archive`, `export`

## 3. مصفوفة الصلاحيات (RBAC Matrix)
| Resource | Super Admin | School Admin | Teacher | Student | Parent |
|---|---|---|---|---|---|
| `student` | C, R, U, D, Archive, Export | C, R, U, Archive, Export | R (صفوفه) | R (نفسه) | R (أبناؤه) |
| `teacher` | C, R, U, D, Archive | C, R, U, Archive | R (نفسه) | - | - |
| `class` | C, R, U, D | C, R, U, D | R (المسندة) | R (صفه) | R (صف أبنائه) |
| `subject` | C, R, U, D | C, R, U, D | R (مواده) | R (مواده) | R (مواد أبنائه) |
| `attendance` | C, R, U, D, Export | C, R, U, Export | C, R, U (صفوفه) | R (نفسه) | R (أبناؤه) |
| `exam` | C, R, U, D | C, R, U, D | C, R, U (مواده) | R (صفه) | R (أبناؤه) |
| `grade` | C, R, U, D, Export | C, R, U, Export | C, R, U (مواده) | R (نفسه) | R (أبناؤه) |
| `timetable` | C, R, U, D | C, R, U, D | R (جدوله) | R (جدوله) | R (جدول أبنائه) |
| `payment` | C, R, U, D, Export | C, R, U, Export | - | R (رسومه) | R (أبناؤه) |
| `notification` | C, R, D | C, R | C, R (لصفوفه) | R | R |
| `report` | R, Export (الكل) | R, Export (المدرسة) | R, Export (طلابه) | R (كشفه) | R (أبناؤه) |
| `user` | C, R, U, D | R | - | - | - |
| `settings` | R, U | - | - | - | - |

## 4. قواعد الملكية (Ownership Rules)
1. **المدرس**: يرى فقط الصفوف والطلاب المسندين إليه.
2. **الطالب**: يرى فقط بياناته ودرجاته (`studentId === currentUser.studentId`).
3. **ولي الأمر**: يرى فقط الأبناء المرتبطين به عبر `ParentStudent`.
4. **تعديل درجة خارج التخصص**: إذا حاول مدرس تعديل درجة في مادة غير مسندة إليه، يرفض الخادم بـ `403 Forbidden` ويسجل المحاولة في `AuditLog`.

## 5. الكيانات المستخرجة (Noun Extraction)
- `Person`, `User`, `Role`, `Permission`, `Student`, `Teacher`, `Parent`, `Administrator`
- `School`, `Classroom`, `ClassSection`, `Subject`, `Enrollment`, `Timetable`, `Exam`, `Grade`
- `Attendance`, `AttendanceRecord`, `Invoice`, `Payment`, `Notification`, `Announcement`, `Report`, `AuditLog`