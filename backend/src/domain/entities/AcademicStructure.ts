export class ClassSection {
  private readonly id: string;
  private _name: string;
  private _capacity: number;
  private _studentIds: Set<string>;

  constructor(id: string, name: string, capacity: number, studentIds: string[] = []) {
    if (capacity < 1) throw new Error('طاقة الشعبة الاستيعابية يجب أن تكون 1 على الأقل');
    this.id = id;
    this._name = name.trim();
    this._capacity = capacity;
    this._studentIds = new Set(studentIds);
  }

  public getId(): string { return this.id; }
  public getName(): string { return this._name; }
  public getCapacity(): number { return this._capacity; }
  public getStudentCount(): number { return this._studentIds.size; }

  public hasCapacity(): boolean {
    return this._studentIds.size < this._capacity;
  }

  // Aggregation: الشعبة تضم طلاباً لهم وجودهم المستقل
  public enrollStudent(studentId: string): void {
    if (!this.hasCapacity()) {
      throw new Error(`الشعبة ${this._name} ممتلئة (الحد الأقصى ${this._capacity})`);
    }
    this._studentIds.add(studentId);
  }

  public removeStudent(studentId: string): void {
    this._studentIds.delete(studentId);
  }
}

export class Classroom {
  private readonly id: string;
  private _name: string;
  private _gradeLevel: number;
  private _sections: ClassSection[] = []; // Composition

  constructor(id: string, name: string, gradeLevel: number) {
    this.id = id;
    this._name = name.trim();
    this._gradeLevel = gradeLevel;
  }

  public getId(): string { return this.id; }
  public getName(): string { return this._name; }
  public getGradeLevel(): number { return this._gradeLevel; }
  public getSections(): readonly ClassSection[] { return this._sections; }

  public addSection(section: ClassSection): void {
    this._sections.push(section);
  }
}

export class School {
  private readonly id: string;
  private _name: string;
  private _academicYear: string;
  private _classrooms: Classroom[] = []; // Composition

  constructor(id: string, name: string, academicYear: string) {
    this.id = id;
    this._name = name.trim();
    this._academicYear = academicYear.trim();
  }

  public getId(): string { return this.id; }
  public getName(): string { return this._name; }
  public getAcademicYear(): string { return this._academicYear; }
  public getClassrooms(): readonly Classroom[] { return this._classrooms; }

  public addClassroom(classroom: Classroom): void {
    this._classrooms.push(classroom);
  }
}