import { Injectable } from '@angular/core';
import * as XLSX from '@e965/xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({ providedIn: 'root' })
export class ExportService {
  toExcel = <T extends object>(rows: readonly T[], fileName: string, sheetName = 'Data'): void => {
    const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${this.safeName(fileName)}.xlsx`);
  };

  toCsv = <T extends object>(rows: readonly T[], fileName: string): void => {
    const worksheet = XLSX.utils.json_to_sheet(rows as T[]);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.safeName(fileName)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  toPdf = (
    headers: readonly string[],
    rows: readonly (string | number)[][],
    fileName: string,
    title: string,
  ): void => {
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
