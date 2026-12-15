import { IReportGenerator, ReportOutput } from '../../domain/interfaces';

export class ExcelCsvReportGenerator implements IReportGenerator {
  public getFormat(): 'EXCEL' | 'PDF' {
    return 'EXCEL';
  }

  public generate(title: string, headers: string[], rows: (string | number)[][]): ReportOutput {
    const csvLines = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ];
    return {
      filename: `${title.replace(/\s+/g, '_')}.csv`,
      mimeType: 'text/csv;charset=utf-8;',
      content: '\uFEFF' + csvLines.join('\n'),
    };
  }
}

export class PdfHtmlReportGenerator implements IReportGenerator {
  public getFormat(): 'EXCEL' | 'PDF' {
    return 'PDF';
  }

  public generate(title: string, headers: string[], rows: (string | number)[][]): ReportOutput {
    const ths = headers.map((h) => `<th style="border:1px solid #cbd5e1;padding:8px;background:#1e3a8a;color:#fff;">${h}</th>`).join('');
    const trs = rows
      .map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #cbd5e1;padding:8px;">${c}</td>`).join('')}</tr>`)
      .join('');

    const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family:sans-serif;padding:24px;"><h2>${title}</h2><table style="border-collapse:collapse;width:100%;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;

    return {
      filename: `${title.replace(/\s+/g, '_')}.html`,
      mimeType: 'text/html;charset=utf-8;',
      content: html,
    };
  }
}