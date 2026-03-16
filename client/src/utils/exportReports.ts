import jsPDF from 'jspdf';
import { Transaction } from '../store/transactionStore';
import { formatCurrency, CurrencyCode } from './currency';

export function exportToCSV(transactions: Transaction[], filename: string = 'finanzify_report'): void {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Currency'];

  const rows = transactions.map((t) => [
    t.date,
    `"${t.description}"`,
    t.category_name,
    t.category_type,
    t.amount.toFixed(2),
    t.currency,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToPDF(
  transactions: Transaction[],
  summary: { income: number; expenses: number; net: number },
  currency: CurrencyCode = 'USD',
  filename: string = 'finanzify_report'
): void {
  const doc = new jsPDF('l', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Dark background
  doc.setFillColor(10, 10, 26);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header gradient bar
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, pageWidth, 2, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('Finanzify Pro', 20, 22);

  doc.setFontSize(12);
  doc.setTextColor(160, 160, 200);
  doc.setFont('helvetica', 'normal');
  doc.text('Financial Report', 20, 30);

  // Date
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 160);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, pageWidth - 20, 22, { align: 'right' });
  doc.text(`Currency: ${currency}`, pageWidth - 20, 30, { align: 'right' });

  // Summary cards
  const cardY = 42;
  const cardW = (pageWidth - 50) / 3;

  // Income card
  doc.setFillColor(16, 185, 129, 15);
  doc.roundedRect(20, cardY, cardW, 25, 3, 3, 'F');
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(20, cardY, 3, 25, 1.5, 1.5, 'F');
  doc.setTextColor(180, 255, 220);
  doc.setFontSize(9);
  doc.text('TOTAL INCOME', 28, cardY + 9);
  doc.setTextColor(16, 185, 129);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(summary.income, currency), 28, cardY + 20);

  // Expenses card
  const card2X = 20 + cardW + 5;
  doc.setFillColor(244, 63, 94, 15);
  doc.roundedRect(card2X, cardY, cardW, 25, 3, 3, 'F');
  doc.setFillColor(244, 63, 94);
  doc.roundedRect(card2X, cardY, 3, 25, 1.5, 1.5, 'F');
  doc.setTextColor(255, 180, 190);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('TOTAL EXPENSES', card2X + 8, cardY + 9);
  doc.setTextColor(244, 63, 94);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(summary.expenses, currency), card2X + 8, cardY + 20);

  // Net card
  const card3X = card2X + cardW + 5;
  const netColor = summary.net >= 0 ? [16, 185, 129] : [244, 63, 94];
  doc.setFillColor(netColor[0], netColor[1], netColor[2], 15);
  doc.roundedRect(card3X, cardY, cardW, 25, 3, 3, 'F');
  doc.setFillColor(netColor[0], netColor[1], netColor[2]);
  doc.roundedRect(card3X, cardY, 3, 25, 1.5, 1.5, 'F');
  doc.setTextColor(200, 200, 230);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('NET SAVINGS', card3X + 8, cardY + 9);
  doc.setTextColor(netColor[0], netColor[1], netColor[2]);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(summary.net, currency), card3X + 8, cardY + 20);

  // Table
  const tableY = cardY + 35;
  const tableHeaders = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const colWidths = [30, 90, 40, 25, 35];
  const colX = [20, 50, 140, 180, 205];

  // Table header
  doc.setFillColor(25, 25, 50);
  doc.rect(20, tableY, pageWidth - 40, 10, 'F');
  doc.setTextColor(160, 160, 210);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  tableHeaders.forEach((h, i) => {
    doc.text(h, colX[i] + 3, tableY + 7);
  });

  // Table rows
  let rowY = tableY + 10;
  const rowHeight = 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  transactions.slice(0, 50).forEach((t, index) => {
    if (rowY > pageHeight - 20) {
      doc.addPage();
      doc.setFillColor(10, 10, 26);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      rowY = 20;
    }

    if (index % 2 === 0) {
      doc.setFillColor(20, 20, 40);
      doc.rect(20, rowY, pageWidth - 40, rowHeight, 'F');
    }

    const isIncome = t.category_type === 'income';
    doc.setTextColor(200, 200, 220);
    doc.text(t.date, colX[0] + 3, rowY + 5.5);
    doc.text(t.description.substring(0, 38), colX[1] + 3, rowY + 5.5);
    doc.text(t.category_name, colX[2] + 3, rowY + 5.5);

    if (isIncome) {
      doc.setTextColor(16, 185, 129);
    } else {
      doc.setTextColor(244, 63, 94);
    }
    doc.text(t.category_type, colX[3] + 3, rowY + 5.5);
    doc.text(`${isIncome ? '+' : '-'}${formatCurrency(t.amount, t.currency as CurrencyCode)}`, colX[4] + 3, rowY + 5.5);

    rowY += rowHeight;
  });

  // Footer
  doc.setTextColor(80, 80, 120);
  doc.setFontSize(8);
  doc.text('Finanzify Pro — Premium Finance Dashboard', 20, pageHeight - 8);
  doc.text(`Total transactions: ${transactions.length}`, pageWidth - 20, pageHeight - 8, { align: 'right' });

  doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
}
