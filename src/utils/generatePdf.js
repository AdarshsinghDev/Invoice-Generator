import jsPDF from "jspdf";
import "jspdf-autotable";

const generatePdf = (invoiceData) => {
  const { invoiceNo, customer, items, total } = invoiceData;

  // Create PDF
  const doc = new jsPDF();

  // ===== Header =====
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Next Generation", 14, 20);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Invoice", 14, 30);

  // ===== Invoice Info =====
  doc.text(`Invoice No: ${invoiceNo}`, 14, 40);
  doc.text(`Customer: ${customer}`, 14, 48);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 56);

  // ===== Table =====
  const tableColumn = ["Item", "Qty", "Price", "Total"];
  const tableRows = [];

  items.forEach((item) => {
    const itemTotal = item.qty * item.price;
    tableRows.push([
      item.name,
      item.qty,
      `₹${item.price}`,
      `₹${itemTotal}`,
    ]);
  });

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 65,
    theme: "grid",
    styles: {
      fontSize: 10,
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [0, 0, 0],
      textColor: 255,
    },
  });

  // ===== Grand Total =====
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFont("helvetica", "bold");
  doc.text(`Grand Total: ₹${total}`, 14, finalY);

  // ===== Save PDF =====
  doc.save(`Invoice_${invoiceNo}.pdf`);
};

export default generatePdf;
