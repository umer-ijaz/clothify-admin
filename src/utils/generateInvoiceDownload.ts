import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const generateInvoicePDF = ({
  orderData,
  taxRate,
}: {
  orderData: any;
  taxRate: number;
}) => {
  // Create a new PDF document
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let currentPage = 1;
  let totalPages = 1;

  // Function to add header and footer to each page
  const addHeaderAndFooter = (pageNum: number) => {
    // Add background design elements
    // Light gray background for header
    doc.setFillColor(248, 249, 250);
    doc.rect(0, 0, pageWidth, 40, "F");

    // Accent color bar on left side
    doc.setFillColor(220, 38, 38); // Red color
    doc.rect(0, 0, 10, pageHeight, "F");

    // Logo and Title in header
    doc.setFontSize(24);
    doc.setTextColor(220, 38, 38); // Red color for main title
    doc.setFont("helvetica", "bold");
    doc.text("DANIEL", 20, 20);
    doc.setFontSize(12);
    doc.text("E-COMMERCE", 20, 28);

    // Add page number
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(
      `Page ${pageNum} of ${totalPages}`,
      pageWidth - 20,
      pageHeight - 10,
      { align: "right" }
    );

    // Footer
    const footerY = pageHeight - 20;
    doc.setDrawColor(220, 38, 38);
    doc.setLineWidth(0.5);
    doc.line(20, footerY - 10, pageWidth - 20, footerY - 10);

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.text(
      "Thank you for shopping with Daniel E-Commerce!",
      pageWidth / 2,
      footerY - 5,
      { align: "center" }
    );
    doc.text(
      `www.daniel-ecommerce.com | support@daniel-ecommerce.com | +1 (555) 123-4567`,
      pageWidth / 2,
      footerY,
      {
        align: "center",
      }
    );
  };

  // Function to calculate total pages
  const calculateTotalPages = () => {
    // Estimate based on number of items (each item takes about 10mm height)
    const itemsHeight = orderData.items.length * 10 + 150; // 150mm for headers, customer info, etc.
    return Math.ceil(itemsHeight / (pageHeight - 40)); // Subtract 40mm for margins
  };

  // Calculate total pages before starting
  totalPages = Math.max(1, calculateTotalPages());

  // Add first page header
  addHeaderAndFooter(currentPage);

  // Invoice title and number
  doc.setFontSize(16);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 20, 50);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.text(`Invoice #: ${orderData.invoice?.invoiceId}`, 20, 58);
  doc.text(`Date: ${currentDate}`, 20, 65);
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Order #: ${orderData.id}`, 105, 58);

  // Horizontal line
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.5);
  doc.line(20, 70, pageWidth - 20, 70);

  // Two-column layout for customer and payment info
  const colWidth = (pageWidth - 40) / 2;

  // Left column - Customer Information
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO", 20, 85);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.text(`${orderData.customerInfo.name}`, 20, 95);
  doc.text(`${orderData.customerInfo.address}`, 20, 102);
  if (orderData.customerInfo.apartment) {
    doc.text(`Apartment: ${orderData.customerInfo.apartment}`, 20, 109);
    doc.text(`${orderData.customerInfo.city}`, 20, 116);
    doc.text(`Phone: ${orderData.customerInfo.phone}`, 20, 123);
    doc.text(`Email: ${orderData.customerInfo.email}`, 20, 130);
  } else {
    doc.text(`${orderData.customerInfo.city}`, 20, 109);
    doc.text(`Phone: ${orderData.customerInfo.phone}`, 20, 116);
    doc.text(`Email: ${orderData.customerInfo.email}`, 20, 123);
  }

  // Right column - Payment Information
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT DETAILS", 20 + colWidth, 85);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.text(`Method: ${orderData.paymentMethod}`, 20 + colWidth, 95);
  doc.text(
    `Status: ${orderData.paymentDetails?.status || "Pending"}`,
    20 + colWidth,
    102
  );
  doc.text(
    `Transaction ID: ${orderData.paymentDetails?.transactionId || "N/A"}`,
    20 + colWidth,
    109
  );

  if (orderData.paymentDetails?.date) {
    doc.text(`Date: ${orderData.paymentDetails.date}`, 20 + colWidth, 116);
  }

  if (orderData.paymentDetails?.expectedDelivery) {
    doc.text(
      `Expected Delivery: ${orderData.paymentDetails.expectedDelivery}`,
      20 + colWidth,
      123
    );
  }

  // Horizontal line before table
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(20, 140, pageWidth - 20, 140);

  // Order Items Table
  const tableColumn = ["Item", "ID", "Color", "Size", "Price", "Qty", "Total"];
  const tableRows = orderData.items.map((item: any) => {
    const itemPrice = item.price ?? 0;
    const itemQuantity = item.quantity ?? 1;
    const itemTotal = (itemPrice * itemQuantity).toFixed(2);

    return [
      item.name,
      item.id,
      item.color || "N/A",
      item.size || "N/A",
      `$${itemPrice.toFixed(2)}`,
      itemQuantity,
      `$${itemTotal}`,
    ];
  });

  // Add the table with custom styling
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 145,
    theme: "grid",
    styles: {
      fontSize: 8,
      textColor: [80, 80, 80],
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 25, halign: "left" },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 15, halign: "center" },
      4: { cellWidth: 20, halign: "right" },
      5: { cellWidth: 15, halign: "center" },
      6: { cellWidth: 25, halign: "right" },
    },
    margin: { left: 20, right: 20 },
    didDrawPage: (data) => {
      // Add header and footer to each new page
      if (data.pageNumber > currentPage) {
        currentPage = data.pageNumber;
        addHeaderAndFooter(currentPage);
      }
    },
  });

  // Get the final Y position after the table
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Check if we have enough space for summary, otherwise add a new page
  if (finalY > pageHeight - 80) {
    doc.addPage();
    currentPage++;
    addHeaderAndFooter(currentPage);
    // Reset finalY for the new page
    const newFinalY = 50;

    // Add summary on the new page
    addOrderSummary(doc, orderData, taxRate, newFinalY, pageWidth);
  } else {
    // Add summary on the current page
    addOrderSummary(doc, orderData, taxRate, finalY, pageWidth);
  }

  // Save the PDF
  doc.save(`invoice-${orderData.invoice?.invoiceId}.pdf`);
};

// Helper function to add order summary
const addOrderSummary = (
  doc: any,
  orderData: any,
  taxRate: number,
  yPosition: number,
  pageWidth: number
) => {
  // Subtotal Calculation
  const subtotal =
    orderData.subtotal ??
    orderData.items.reduce((acc: number, item: any) => {
      const itemPrice = item.price ?? 0;
      const itemQuantity = item.quantity ?? 1;
      return acc + itemPrice * itemQuantity;
    }, 0);

  // Tax calculation
  const calculatedTax = subtotal * ((taxRate || 0) / 100);
  const deliveryFee = orderData.deliveryFee ?? 0;
  const total = subtotal + calculatedTax + deliveryFee;

  // Summary box with totals
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(pageWidth - 100, yPosition, 80, 60, 3, 3, "F");

  // Add summary with right alignment
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Subtotal:`, pageWidth - 60, yPosition + 10, { align: "right" });
  doc.text(`Tax (${taxRate}%):`, pageWidth - 60, yPosition + 20, {
    align: "right",
  });
  doc.text(`Delivery Fee:`, pageWidth - 60, yPosition + 30, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setTextColor(60, 60, 60);
  doc.text(`$${subtotal.toFixed(2)}`, pageWidth - 25, yPosition + 10, {
    align: "right",
  });
  doc.text(`$${calculatedTax.toFixed(2)}`, pageWidth - 25, yPosition + 20, {
    align: "right",
  });
  doc.text(`$${deliveryFee.toFixed(2)}`, pageWidth - 25, yPosition + 30, {
    align: "right",
  });

  // Total with highlight
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.5);
  doc.line(pageWidth - 100, yPosition + 40, pageWidth - 20, yPosition + 40);

  doc.setFontSize(12);
  doc.setTextColor(220, 38, 38);
  doc.text(`TOTAL:`, pageWidth - 60, yPosition + 48, { align: "right" });
  doc.text(`$${total.toFixed(2)}`, pageWidth - 25, yPosition + 48, {
    align: "right",
  });

  // Add order notes if available
  if (orderData.notes) {
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.setFont("helvetica", "bold");
    doc.text("Order Notes:", 20, yPosition + 10);
    doc.setFont("helvetica", "normal");
    doc.text(orderData.notes, 20, yPosition + 20);
  }
};

export default generateInvoicePDF;
