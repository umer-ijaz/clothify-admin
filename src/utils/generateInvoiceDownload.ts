import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const generateInvoicePDF = ({
  orderData,
  taxRate,
}: {
  orderData: any;
  taxRate: number;
}) => {
  const doc = new jsPDF();
  const invoiceNumber = Math.floor(100000 + Math.random() * 900000);
  const currentDate = new Date().toLocaleDateString();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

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

  // Add "logo" on right side (text-based since we don't have an actual image)
  // Logo dimensions and position
  const logoWidth = 30;
  const logoHeight = 20;
  const logoX = pageWidth - 40;
  const logoY = 10;
  const hexId = orderData.id; // e.g., "1A3F"
  const octalId = parseInt(hexId, 16).toString(8);

  // Add the logo image
  // Note: You need to provide a valid image URL or base64 string
  // For a real implementation, you would use a real image path
  try {
    // Method 1: Using a URL (if the image is publicly accessible)
    doc.addImage("/logo.png", "PNG", logoX, logoY, logoWidth, logoHeight);
  } catch (error) {
    console.error("Error adding logo image:", error);

    // Fallback to text if image fails to load
    doc.setFillColor(220, 38, 38);
    doc.rect(logoX, logoY, logoWidth, logoHeight, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("DANIEL", logoX + logoWidth / 2, logoY + 10, {
      align: "center",
    });
    doc.text("SHOP", logoX + logoWidth / 2, logoY + 15, { align: "center" });
  }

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
  const addressLines = orderData.customerInfo.address.split(", ");
  doc.text(addressLines[0], 20, 102);
  doc.text(addressLines[1] || "", 20, 106);
  doc.text(`${orderData.customerInfo.city}`, 20, 109);
  doc.text(`Phone: ${orderData.customerInfo.phone}`, 20, 116);
  doc.text(`Email: ${orderData.customerInfo.email}`, 20, 123);

  // Right column - Payment Information
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT DETAILS", 20 + colWidth, 85);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.text(`Method: ${orderData.paymentMethod}`, 20 + colWidth, 95);

  // Add detailed payment information based on payment method
  if (orderData.paymentMethod.includes("Credit Card")) {
    const cardType = orderData.paymentMethod.includes("mastercard")
      ? "Mastercard"
      : "Visa";
    doc.text(`Card Type: ${cardType}`, 20 + colWidth, 102);
    doc.text(
      `Card Number: **** **** **** ${
        orderData.paymentDetails?.lastFour || "1234"
      }`,
      20 + colWidth,
      109
    );
    doc.text(
      `Transaction ID: ${
        orderData.paymentDetails?.transactionId ||
        "TXN" + Math.floor(Math.random() * 1000000)
      }`,
      20 + colWidth,
      116
    );
    doc.text(
      `Status: ${orderData.paymentDetails?.status || "Completed"}`,
      20 + colWidth,
      123
    );
  } else {
    doc.text(
      `Status: ${
        orderData.paymentDetails?.status || "Pending (Cash on Delivery)"
      }`,
      20 + colWidth,
      102
    );
    doc.text(
      `Transaction ID: ${
        orderData.paymentDetails?.transactionId ||
        "COD" + Math.floor(Math.random() * 1000000)
      }`,
      20 + colWidth,
      109
    );
    doc.text(
      `Expected Delivery: ${
        orderData.paymentDetails?.expectedDelivery ||
        new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()
      }`,
      20 + colWidth,
      116
    );
  }

  // Horizontal line before table
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(20, 135, pageWidth - 20, 135);

  // Order Items Table
  const tableColumn = ["Item", "Quantity", "Price", "Total"];
  const tableRows = orderData.items.map((item: any) => {
    const itemPrice = item.price ?? 0;
    const itemQuantity = item.quantity ?? 1;
    const itemTotal = (itemPrice * itemQuantity * (1 + taxRate / 100)).toFixed(
      2
    ); // Calculate total with tax

    return [
      item.name,
      itemQuantity,
      `$${itemPrice.toFixed(2)}`,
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
      fontSize: 9,
      textColor: [80, 80, 80],
      cellPadding: 6,
    },
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 30, halign: "center" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 40, halign: "right" },
    },
    margin: { left: 20, right: 20 },
  });

  // Get the final Y position after the table
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Subtotal Calculation
  const subtotal = orderData.items.reduce((acc: number, item: any) => {
    const itemPrice = item.price ?? 0;
    const itemQuantity = item.quantity ?? 1;
    return acc + itemPrice * itemQuantity;
  }, 0);

  // tax calculation
  const calculatedTax = subtotal * (taxRate / 100);
  const total = subtotal + calculatedTax + (orderData.deliveryFee ?? 0);

  // Summary box with totals
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(pageWidth - 100, finalY, 80, 50, 3, 3, "F");

  // Add summary with right alignment
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Subtotal:`, pageWidth - 60, finalY + 10, { align: "right" });
  doc.text(`Tax (${taxRate}%):`, pageWidth - 60, finalY + 20, {
    align: "right",
  }); // Display tax rate
  doc.text(`Delivery Fee:`, pageWidth - 60, finalY + 30, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setTextColor(60, 60, 60);
  doc.text(`$${subtotal.toFixed(2)}`, pageWidth - 25, finalY + 10, {
    align: "right",
  });
  doc.text(`$${calculatedTax.toFixed(2)}`, pageWidth - 25, finalY + 20, {
    align: "right",
  });
  doc.text(
    `$${(orderData.deliveryFee ?? 0).toFixed(2)}`,
    pageWidth - 25,
    finalY + 30,
    {
      align: "right",
    }
  );

  // Total with highlight
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.5);
  doc.line(pageWidth - 100, finalY + 40, pageWidth - 20, finalY + 40);

  doc.setFontSize(12);
  doc.setTextColor(220, 38, 38);
  doc.text(`TOTAL:`, pageWidth - 60, finalY + 48, { align: "right" });
  doc.text(`$${total.toFixed(2)}`, pageWidth - 25, finalY + 48, {
    align: "right",
  });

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

  // Save the PDF
  doc.save(`invoice-${invoiceNumber}.pdf`);
};

export default generateInvoicePDF;
