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
  const detailTable = report.tables.at(-1);
  const { widths } = detailTable;
  const sheet = makeSheet('Rekap Bulanan', report.title, widths);
  sheet.views[0].ySplit = PAYMENT_REPORT_HEADER_ROW - 2;
  sheet.pageSetup.printTitlesRow = `1:${sheet.views[0].ySplit}`;
  let sectionRow = PAYMENT_REPORT_HEADER_ROW - 1;

  for (const table of report.tables) {
    const span = widths.length / table.headers.length;
    const cellWidths = table.headers.map((_, index) =>
      widths.slice(index * span, (index + 1) * span).reduce((sum, width) => sum + width, 0));
    const section = sheet.getRow(sectionRow);
    sheet.mergeCells(sectionRow, 1, sectionRow, widths.length);
    section.getCell(1).value = table.name;
    section.getCell(1).font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FF172033' } };
    section.getCell(1).alignment = { vertical: 'middle' };
    section.height = 24;

    const writeRow = (values, header = false) => {
      const row = sheet.addRow([]);
      for (let index = 0; index < table.headers.length; index += 1) {
        const column = index * span + 1;
        row.getCell(column).value = values[index] ?? null;
        if (span > 1) sheet.mergeCells(row.number, column, row.number, column + span - 1);
      }
      styleRow(row, header, widths.length);
      return row;
    };

    const writeAmountRow = (values) => {
      const row = writeRow(values);
      for (const index of table.currency) {
        const cell = row.getCell(index * span + 1);
        cell.numFmt = REPORT_RUPIAH_FORMAT;
        cell.alignment = { horizontal: 'right', vertical: 'middle' };
      }
      row.height = Math.min(120, Math.max(row.height, ...values.map((value, index) =>
        Math.ceil(String(value ?? '').length / (cellWidths[index] - 3)) * 16 + 8)));
      return row;
    };

    const header = writeRow(table.headers, true);
    if (table.rows.length) {
      table.rows.forEach(writeAmountRow);
      if (table === detailTable) {
        sheet.autoFilter = { from: { row: header.number, column: 1 }, to: { row: sheet.rowCount, column: widths.length } };
      }
    } else {
      const empty = sheet.addRow([EMPTY_LABEL]);
      sheet.mergeCells(empty.number, 1, empty.number, widths.length);
      styleRow(empty, false, widths.length);
    }
    const total = writeAmountRow(table.totalRow);
    total.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { ...cell.font, bold: true, color: { argb: 'FF0F766E' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5F1EE' } };
    });
    sectionRow = total.number + 2;
  }
  finishSheet(sheet);
  return workbook;
};
