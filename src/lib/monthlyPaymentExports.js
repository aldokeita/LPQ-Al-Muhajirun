import { createDailyPaymentPdfLayout } from './dailyPaymentReportAdapters.js';
import { createDailyPaymentWorkbookLayout, PAYMENT_REPORT_HEADER_ROW, REPORT_RUPIAH_FORMAT } from './dailyPaymentExcelReport.js';
import { formatPeriodRupiah } from './paymentPeriodRecap.js';

const EMPTY_LABEL = 'Belum ada pembayaran untuk periode ini.';
const getLayoutMetadata = (report) => ({ ...report, periodLabel: report.period, methodLabel: report.basis });

export const buildMonthlyPaymentPdf = (report) => {
  const { doc, tableOptions, finish } = createDailyPaymentPdfLayout(getLayoutMetadata(report), report.title);
  const pageWidth = doc.internal.pageSize.getWidth() - tableOptions.margin.left - tableOptions.margin.right;
  let cursor = tableOptions.margin.top;
  for (const table of report.tables) {
    if (cursor + 25 > 192) {
      doc.addPage();
      cursor = tableOptions.margin.top;
    }
    const formatRow = (row) => row.map((value, index) =>
      table.currency.includes(index) && typeof value === 'number' ? formatPeriodRupiah(value) : value);
    const totalWidth = table.widths.reduce((sum, width) => sum + width, 0);
    doc.autoTable({
      ...tableOptions,
      startY: cursor + 4,
      head: [table.headers],
      body: table.rows.length ? table.rows.map(formatRow) : [[{ content: EMPTY_LABEL, colSpan: table.headers.length }]],
      foot: [formatRow(table.totalRow)],
      columnStyles: Object.fromEntries(table.widths.map((width, index) => [index, { cellWidth: pageWidth * width / totalWidth }])),
      didParseCell: ({ cell, column }) => {
        if (table.currency.includes(column.index)) cell.styles.halign = 'right';
      },
      willDrawPage: ({ pageNumber }) => {
        doc.setTextColor(23, 32, 51);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(table.name, 14, pageNumber === 1 ? cursor : tableOptions.margin.top - 2);
      },
    });
    cursor = doc.lastAutoTable.finalY + 10;
  }
  return finish();
};

export const buildMonthlyPaymentWorkbook = async (report) => {
  const { workbook, makeSheet, styleRow, finishSheet } = await createDailyPaymentWorkbookLayout(getLayoutMetadata(report), report.title);
  const headerRow = PAYMENT_REPORT_HEADER_ROW;
  for (const table of report.tables) {
    const title = `Rekap Bulanan · ${table.name}`;
    const sheet = makeSheet(table.name, title, table.widths);
    const columnCount = table.headers.length;
    const header = sheet.getRow(headerRow);
    header.values = table.headers;
    styleRow(header, true);

    const writeRow = (values) => {
      const row = sheet.addRow(values);
      styleRow(row, false, columnCount);
      for (const column of table.currency) {
        const cell = row.getCell(column + 1);
        cell.numFmt = REPORT_RUPIAH_FORMAT;
        cell.alignment = { horizontal: 'right', vertical: 'middle' };
      }
      row.height = Math.min(120, Math.max(row.height, ...values.map((value, column) =>
        Math.ceil(String(value ?? '').length / (table.widths[column] - 3)) * 16 + 8)));
      return row;
    };

    if (table.rows.length) {
      table.rows.forEach(writeRow);
      sheet.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: sheet.rowCount, column: columnCount } };
    } else {
      const empty = sheet.addRow([EMPTY_LABEL]);
      sheet.mergeCells(empty.number, 1, empty.number, columnCount);
      styleRow(empty, false, columnCount);
    }
    const total = writeRow(table.totalRow);
    total.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { ...cell.font, bold: true, color: { argb: 'FF0F766E' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5F1EE' } };
    });
    finishSheet(sheet);
  }
  return workbook;
};
