import { Injectable, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';
import { FileDownloadService } from './file-download.service';

@Injectable({ providedIn: 'root' })
export class ExportService {
  private readonly notifications = inject(NotificationService);
  private readonly fileDownloads = inject(FileDownloadService);

  toExcel = <T extends object>(rows: readonly T[], fileName: string, sheetName = 'Data'): void => {
    void import('@e965/xlsx')
      .then((XLSX) => {
        const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        const data = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        return this.fileDownloads.download(blob, `${this.safeName(fileName)}.xlsx`);
      })
      .then((result) => this.notifyNativeDownload(result.location))
      .catch(() => this.notifications.error('Excel export could not be generated or saved.'));
  };

  toCsv = <T extends object>(rows: readonly T[], fileName: string): void => {
    void import('@e965/xlsx')
      .then((XLSX) => {
        const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        return this.fileDownloads.download(blob, `${this.safeName(fileName)}.csv`);
      })
      .then((result) => this.notifyNativeDownload(result.location))
      .catch(() => this.notifications.error('CSV export could not be generated or saved.'));
  };

  toPdf = (
    headers: readonly string[],
    rows: readonly (string | number)[][],
    fileName: string,
    title: string,
    details?: {
      subtitle: string;
      left: { heading: string; lines: readonly string[] };
      right: { heading: string; lines: readonly string[] };
    },
  ): void => {
    void Promise.all([import('jspdf'), import('jspdf-autotable')])
      .then(([{ jsPDF }, { default: autoTable }]) => {
        const document = new jsPDF({ orientation: 'landscape' });
        const pdfText = (value: string): string => value.replace(/₹/g, 'INR ');
        document.setFont('helvetica', 'bold');
        document.setFontSize(18);
        const titleLines = document.splitTextToSize(pdfText(title), 269);
        document.text(titleLines, document.internal.pageSize.getWidth() / 2, 16, { align: 'center' });
        let startY = 17 + titleLines.length * 7;
        if (details) {
          const subtitleLines = document.splitTextToSize(pdfText(details.subtitle), 269);
          document.setFont('helvetica', 'normal');
          document.setFontSize(10);
          document.text(subtitleLines, 14, startY);

          const headingY = startY + subtitleLines.length * 5 + 3;
          const leftX = 14;
          const rightX = 151;
          const columnWidth = 132;
          const leftLines = details.left.lines.flatMap((line) =>
            document.splitTextToSize(pdfText(line), columnWidth),
          );
          const rightLines = details.right.lines.flatMap((line) =>
            document.splitTextToSize(pdfText(line), columnWidth),
          );
          document.setFont('helvetica', 'bold');
          document.setFontSize(10);
          document.text(pdfText(details.left.heading), leftX, headingY);
          document.text(pdfText(details.right.heading), rightX, headingY);
          document.setFont('helvetica', 'normal');
          document.setFontSize(9);
          if (leftLines.length) document.text(leftLines, leftX, headingY + 5);
          if (rightLines.length) document.text(rightLines, rightX, headingY + 5);
          startY = headingY + 8 + Math.max(leftLines.length, rightLines.length) * 4.5;
        }
        autoTable(document, {
          head: [headers.map(pdfText)],
          body: rows.map((row) =>
            row.map((value) => (typeof value === 'string' ? pdfText(value) : value)),
          ),
          startY,
          styles: { fontSize: 8 },
        });
        const blob = document.output('blob');
        return this.fileDownloads.download(blob, `${this.safeName(fileName)}.pdf`);
      })
      .then((result) => this.notifyNativeDownload(result.location))
      .catch(() => this.notifications.error('PDF export could not be generated or saved.'));
  };

  private notifyNativeDownload = (location?: string): void => {
    if (location) this.notifications.success(`File downloaded. Find it in ${location}.`);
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
