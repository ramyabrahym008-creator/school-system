export class Exam {
  private readonly id: string;
  private _title: string;
  private _examDate: Date;
  private _maxScore: number;
  private _passMark: number;

  constructor(id: string, title: string, examDate: Date, maxScore: number, passMark: number) {
    if (maxScore <= 0) throw new Error('الدرجة النهائية يجب أن تكون أكبر من صفر');
    if (passMark < 0 || passMark > maxScore) throw new Error('درجة النجاح غير صالحة');
    this.id = id;
    this._title = title.trim();
    this._examDate = examDate;
    this._maxScore = maxScore;
    this._passMark = passMark;
  }

  public getId(): string { return this.id; }
  public getTitle(): string { return this._title; }
  public getExamDate(): Date { return this._examDate; }
  public getMaxScore(): number { return this._maxScore; }
  public getPassMark(): number { return this._passMark; }
}

export class Grade {
  private readonly id: string;
  private readonly examId: string;
  private readonly studentId: string;
  private _score: number;
  private readonly _maxScore: number;
  private _remarks: string | null;

  constructor(id: string, examId: string, studentId: string, score: number, maxScore: number, remarks?: string) {
    this.id = id;
    this.examId = examId;
    this.studentId = studentId;
    this._maxScore = maxScore;
    this._score = this.validateScore(score);
    this._remarks = remarks ?? null;
  }

  public getId(): string { return this.id; }
  public getExamId(): string { return this.examId; }
  public getStudentId(): string { return this.studentId; }
  public getScore(): number { return this._score; }
  public getMaxScore(): number { return this._maxScore; }
  public getRemarks(): string | null { return this._remarks; }

  public setScore(newScore: number): void {
    this._score = this.validateScore(newScore);
  }

  public isPassing(passMark: number): boolean {
    return this._score >= passMark;
  }

  public getPercentage(): number {
    return Number(((this._score / this._maxScore) * 100).toFixed(2));
  }

  private validateScore(score: number): number {
    if (score < 0 || score > this._maxScore) {
      throw new Error(`الدرجة يجب أن تكون بين 0 و ${this._maxScore}`);
    }
    return score;
  }
}