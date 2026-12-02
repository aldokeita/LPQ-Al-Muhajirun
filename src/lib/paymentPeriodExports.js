import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
import { formatPeriodRupiah } from './paymentPeriodRecap.js';
import { getDailyReportMetadata } from './dailyPaymentReportAdapters.js';

import { buildMonthlyPaymentPdf, buildMonthlyPaymentWorkbook } from './monthlyPaymentExports.js';

applyPlugin(jsPDF);
const GREEN = '0F766E';
const fill = (color) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + color } });

export const buildPaymentPeriodPdf = (report) => {
  if (report.kind === 'monthly') return buildMonthlyPaymentPdf(report);
  const { branding, generatedLabel } = getDailyReportMetadata(report);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const drawHeading = () => {
    if (branding.logoDataUrl) {
      try { doc.addImage(branding.logoDataUrl, 'PNG', 14, 9, 22, 22); } catch { /* Keep the text header. */ }
    }
    doc.setTextColor(23, 32, 51);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(branding.institutionName, 148.5, 17, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(branding.yayasanName, 148.5, 23, { align: 'center' });
    doc.text(doc.splitTextToSize(branding.address, 220), 148.5, 28, { align: 'center' });
    doc.setDrawColor(15, 118, 110);
    doc.line(14, 37, 283, 37);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(report.title, 14, 44);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(report.period + ' | ' + report.basis, 14, 50);
  };
  const headedPages = new Set();
  let cursor = 59;
  for (const table of report.tables) {
    if (cursor > 166) { doc.addPage(); cursor = 59; }
    doc.autoTable({
      startY: cursor + 5,
      margin: { top: 64, bottom: 17, left: 14, right: 14 },
      head: [table.headers],
      body: table.rows.length ? table.rows.map((row) => row.map((value, index) =>
        table.currency?.includes(index) && typeof value === 'number' ? formatPeriodRupiah(value) : value
      )) : [[{ content: 'Belum ada data untuk periode ini.', colSpan: table.headers.length }]],
      styles: { fontSize: 8, overflow: 'linebreak' },
      headStyles: { fillColor: [15, 118, 110] },
      alternateRowStyles: { fillColor: [241, 245, 244] },
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      columnStyles: Object.fromEntries((table.currency || []).map((column) => [column, { halign: 'right' }])),
      didDrawPage: ({ pageNumber }) => {
        const page = doc.internal.getCurrentPageInfo().pageNumber;
        if (!headedPages.has(page)) { drawHeading(); headedPages.add(page); }
        doc.setFontSize(9);
        doc.text(table.name, 14, pageNumber === 1 ? cursor : 59);
      },
    });
    cursor = doc.lastAutoTable.finalY + 9;
  }
  const count = doc.getNumberOfPages();
  for (let page = 1; page <= count; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.text('Diekspor ' + generatedLabel, 14, 201);
    doc.text('Halaman ' + page + ' dari ' + count, 283, 201, { align: 'right' });
  }
  return doc;
};

export const buildPaymentPeriodWorkbook = async (report) => {
  if (report.kind === 'monthly') return buildMonthlyPaymentWorkbook(report);
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const { branding, generatedLabel } = getDailyReportMetadata(report);
  workbook.creator = branding.institutionName;
  const imageId = branding.logoDataUrl ? workbook.addImage({ base64: branding.logoDataUrl, extension: 'png' }) : undefined;
  const headerRow = 8;
  for (const table of report.tables) {
    const sheet = workbook.addWorksheet(table.name, {
      views: [{ state: 'frozen', ySplit: headerRow, showGridLines: false }],
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:8' },
    });
    sheet.columns = table.headers.map((_, index) => ({ width: table.widths[index] }));
    [branding.yayasanName, branding.institutionName, branding.address, report.title,
      report.period + ' · ' + report.basis, 'Diekspor ' + generatedLabel].forEach((value, index) => {
      const firstColumn = imageId !== undefined && index < 3 ? 2 : 1;
      if (firstColumn < table.headers.length) sheet.mergeCells(index + 1, firstColumn, index + 1, table.headers.length);
      const cell = sheet.getCell(index + 1, firstColumn);
      cell.value = value;
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.font = { name: 'Calibri', bold: index === 1 || index === 3, size: index === 1 ? 16 : 11 };
      sheet.getRow(index + 1).height = index === 2 ? 32 : 23;
    });
    if (imageId !== undefined) sheet.addImage(imageId, { tl: { col: 0.1, row: 0.15 }, ext: { width: 58, height: 58 }, editAs: 'oneCell' });
    const header = sheet.getRow(headerRow);
    header.values = table.headers;
    header.eachCell((cell) => { cell.fill = fill(GREEN); cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }; });
    table.rows.forEach((values, index) => {
      const row = sheet.addRow(values);
      row.eachCell((cell, column) => {
        cell.fill = fill(index % 2 ? 'EFF5F3' : 'FFFFFF');
        cell.alignment = { wrapText: true, vertical: 'middle' };
        if (table.currency?.includes(column - 1) && typeof cell.value === 'number') cell.numFmt = '"Rp" #,##0.00';
      });
      row.height = Math.min(120, Math.max(21, ...values.map((value, column) =>
        Math.ceil(String(value ?? '').length / (table.widths[column] - 3)) * 15 + 6)));
    });
    if (table.rows.length) {
      sheet.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: sheet.rowCount, column: table.headers.length } };
    } else {
      sheet.mergeCells(9, 1, 9, table.headers.length);
      sheet.getCell('A9').value = 'Belum ada data untuk periode ini.';
    }
  }
  return workbook;
};

export const downloadPaymentPeriodReport = async (report, format) => {
  if (format === 'pdf') {
    buildPaymentPeriodPdf(report).save(report.filename + '.pdf');
    return;
  }
  const workbook = await buildPaymentPeriodWorkbook(report);
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = report.filename + '.xlsx';
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
