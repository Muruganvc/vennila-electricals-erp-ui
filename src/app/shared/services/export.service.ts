import { Injectable, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

@Injectable({ providedIn: 'root' })
export class ExportService {
  private readonly notifications = inject(NotificationService);

  toExcel = <T extends object>(rows: readonly T[], fileName: string, sheetName = 'Data'): void => {
    void import('@e965/xlsx')
      .then((XLSX) => {
        const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        XLSX.writeFile(workbook, `${this.safeName(fileName)}.xlsx`);
      })
      .catch(() => this.notifications.error('Excel export could not be generated.'));
  };

  toCsv = <T extends object>(rows: readonly T[], fileName: string): void => {
    void import('@e965/xlsx')
      .then((XLSX) => {
        const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${this.safeName(fileName)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
      })
      .catch(() => this.notifications.error('CSV export could not be generated.'));
  };

  toPdf = (
    headers: readonly string[],
    rows: readonly (string | number)[][],
    fileName: string,
    title: string,
  ): void => {
    void Promise.all([import('jspdf'), import('jspdf-autotable')])
      .then(([{ jsPDF }, { default: autoTable }]) => {
        const document = new jsPDF({ orientation: 'landscape' });
        document.setFontSize(16);
        document.text(title, 14, 16);
        autoTable(document, {
          head: [[...headers]],
          body: rows.map((row) => [...row]),
          startY: 24,
          styles: { fontSize: 8 },
        });
        document.save(`${this.safeName(fileName)}.pdf`);
      })
      .catch(() => this.notifications.error('PDF export could not be generated.'));
  };

  private safeName = (value: string): string => {
    return (
      value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'export'
    );
  };
}
