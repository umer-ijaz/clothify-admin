import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Utility Functions
function base62ToLastFour(str: string): string {
  const charset =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let result = 0n;
  for (let i = 0; i < str.length; i++) {
    const power = BigInt(str.length - i - 1);
    const value = BigInt(charset.indexOf(str[i]));
    result += value * 62n ** power;
  }
  return result.toString().slice(-4);
}

function removeInvPrefix(id: string): string {
  return id.startsWith("INV-") ? id.slice(4) : id;
}

function translateStatus(status: string): string {
  switch (status) {
    case "Completed":
      return "Abgeschlossen";
    case "Pending":
      return "Ausstehend";
    case "Processing":
      return "In Bearbeitung";
    case "Shipped":
      return "Versandt";
    case "Cancelled":
      return "Storniert";
    default:
      return status;
  }
}

// Main PDF Generation Function
export async function generateInvoicePDF(orderData: any) {
  console.log("Calling generateInvoicePDF with:", orderData);
  orderData = orderData.orderData;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let currentY = 0;

  const addHeader = () => {
    doc.setFillColor(248, 249, 250);
    doc.rect(0, 0, pageWidth, 50, "F");
    doc.setFillColor(220, 38, 38);
    doc.rect(0, 0, 10, pageHeight, "F");

    try {
      doc.addImage("/logo.png", "PNG", margin, 10, 40, 30);
    } catch {
      doc.setFontSize(16);
      doc.setTextColor(220, 38, 38);
      doc.text("LOGO", margin, 20);
    }

    const rightX = margin + 60;
    doc.setFontSize(26).setFont("helvetica", "bold").setTextColor(0, 0, 0);
    doc.text("KHURRAM REHMAT", rightX, 15);
    doc.setFontSize(18).setTextColor(220, 38, 38);
    doc.text("DANIEL'S BELIEVE", rightX, 24);
    doc.setFontSize(13).setTextColor(0, 0, 0);
    doc.text("DE359605885", rightX, 30);
    doc.setFontSize(10).setTextColor(90, 90, 90);
    doc.text("Email: info@danilsbelive.de", rightX, 36);
    doc.text("Address: Richthofenstraße 39, 24159 Kiel", rightX, 41);

    currentY = 60;
  };

  const addFooter = () => {
    const footerY = pageHeight - 20;
    doc.setLineWidth(0.5).setDrawColor(220, 38, 38);
    doc.line(margin, footerY - 10, pageWidth - margin, footerY - 10);
    doc.setFontSize(8).setTextColor(150, 150, 150);
    doc.text(
      "Vielen Dank für Ihren Einkauf bei Daniel E-Commerce!",
      pageWidth / 2,
      footerY - 5,
      { align: "center" }
    );
    doc.text(
      "www.danielsbelieve.de | info@danilsbelive.de",
      pageWidth / 2,
      footerY,
      { align: "center" }
    );
  };

  const addInvoiceInfo = () => {
    if (!orderData.invoice || !orderData.invoice.invoiceId) {
      console.error("Missing invoice information in orderData.");
      doc.setFontSize(14).setTextColor(255, 0, 0);
      doc.text("Fehlende Rechnungsdaten", margin, currentY);
      currentY += 20;
      return;
    }

    doc.setFontSize(16).setTextColor(60, 60, 60);
    doc.text("RECHNUNG", margin, currentY);
    doc.setFontSize(10);
    doc.text(
      `Rechnungsnummer: ${orderData.invoice.invoiceId}`,
      margin,
      currentY + 8
    );
    doc.text(
      `Datum: ${new Date(orderData.invoice.date).toLocaleDateString("de-DE")}`,
      margin,
      currentY + 16
    );
    doc.text(
      `Bestellnummer: OID-${removeInvPrefix(
        orderData.invoice.invoiceId
      )}${base62ToLastFour(orderData.id)}`,
      pageWidth / 2 + 8,
      currentY + 8
    );
    currentY += 30;
  };

  const addCustomerAndPaymentInfo = () => {
    const colWidth = (pageWidth - margin * 3) / 2;
    const leftX = margin;
    const rightX = margin * 2 + colWidth;
    const lineHeight = 6;
    const maxLines = 10;

    doc.setFontSize(12).setTextColor(60, 60, 60).setFont("helvetica", "bold");
    doc.text("RECHNUNGSADRESSE", leftX, currentY);
    doc.text("ZAHLUNGSINFORMATIONEN", rightX, currentY);

    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(90, 90, 90);

    const customer = orderData.customerInfo;
    const addressLines = doc.splitTextToSize(
      `${customer.name}\n${customer.companyName || ""}\n${customer.address}\n${
        customer.postcode || ""
      } ${customer.city}\nLand: ${
        customer.country || "Deutschland"
      }\nTelefon: ${customer.phone}\nEmail: ${customer.email}`,
      colWidth - 5
    );

    const payment = orderData.paymentDetails;
    const paymentInfo = [
      `Zahlungsmethode: ${orderData.paymentMethod}`,
      `Transaktions-ID: ${payment.transactionId}`,
      `Datum: ${new Date(payment.date).toLocaleDateString("de-DE")}`,
      ...(payment.time ? [`Uhrzeit: ${payment.time}`] : []),
      `Status: ${translateStatus(payment.status)}`,
      ...(payment.expectedDelivery
        ? [`Voraussichtliche Lieferung: ${payment.expectedDelivery}`]
        : []),
    ];

    const totalLines = Math.max(
      addressLines.length,
      paymentInfo.length,
      maxLines
    );

    addressLines.forEach((line: string, index: number) => {
      if (index < maxLines)
        doc.text(line, leftX, currentY + 10 + index * lineHeight);
    });
    paymentInfo.forEach((line: string, index: number) => {
      if (index < maxLines)
        doc.text(line, rightX, currentY + 10 + index * lineHeight);
    });

    currentY += totalLines * lineHeight + 10;
  };

  const addItemsTable = () => {
    const itemRows = orderData.items.map((item: any) => [
      item.name,
      item.size || "N/A",
      item.color || "N/A",
      item.quantity,
      `€${item.price.toFixed(2)}`,
      `€${(item.price * item.quantity).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Artikel", "Größe", "Farbe", "Menge", "Preis", "Gesamt"]],
      body: itemRows,
      theme: "grid",
      styles: { fontSize: 9, textColor: [60, 60, 60], cellPadding: 4 },
      headStyles: { fillColor: [220, 38, 38], textColor: 255 },
      columnStyles: {
        0: { cellWidth: "auto" },
        1: { halign: "center" },
        2: { halign: "center" },
        3: { halign: "center" },
        4: { halign: "right" },
        5: { halign: "right" },
      },
      margin: { left: margin, right: margin },
      didDrawPage: () => {
        addHeader();
        addFooter();
      },
      showHead: "everyPage",
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;
  };

  const addSummaryAndTerms = () => {
    const summaryWidth = 80;
    const summaryX = pageWidth - margin - summaryWidth;
    const labelX = summaryX + 40;
    const valueX = summaryX + summaryWidth - 5;
    let lineY = currentY + 10;

    doc.setFillColor(248, 249, 250);
    doc.roundedRect(summaryX, currentY, summaryWidth, 50, 3, 3, "F");

    doc
      .setFontSize(9)
      .setTextColor(100, 100, 100)
      .setFont("helvetica", "normal");
    doc.text("Zwischensumme:", labelX, lineY, { align: "right" });
    doc.text("Steuer (19)%:", labelX, (lineY += 6), { align: "right" });
    doc.text("Versand:", labelX, (lineY += 6), { align: "right" });
    doc.text(
      `PromoDiscount (${orderData.promoDiscount || 0})%`,
      labelX,
      (lineY += 6),
      { align: "right" }
    );
    doc.setFont("helvetica", "bold").setTextColor(60, 60, 60);
    lineY = currentY + 10;
    doc.text(`€${orderData.subtotal.toFixed(2)}`, valueX, lineY, {
      align: "right",
    });
    doc.text(`€${orderData.tax.toFixed(2)}`, valueX, (lineY += 6), {
      align: "right",
    });
    doc.text(`€${orderData.deliveryFee.toFixed(2)}`, valueX, (lineY += 6), {
      align: "right",
    });
    doc.text(`€${orderData.promoCost || 0}`, valueX, (lineY += 6), {
      align: "right",
    });

    doc.setDrawColor(220, 38, 38);
    doc.line(summaryX, currentY + 40, summaryX + summaryWidth, currentY + 40);

    doc.setFontSize(12).setTextColor(220, 38, 38);
    doc.text("GESAMTSUMME:", labelX, currentY + 48, { align: "right" });
    doc.text(`€${orderData.total.toFixed(2)}`, valueX, currentY + 48, {
      align: "right",
    });

    currentY += 60;

    const terms = [
      "Vielen Dank für Ihre Bestellung.",
      "Verkauft von",
      "Khurram Rehmat",
      "Daniel’s Believe",
      "Richthofen Str 39, 24159 Kiel",
      "Germany",
      "Ust-IDNr. DE359605885",
    ];

    doc.setFontSize(9).setTextColor(90, 90, 90).setFont("helvetica", "normal");
    for (const line of terms) {
      if (currentY > pageHeight - 30) {
        doc.addPage();
        currentY = 20;
        addHeader();
        addFooter();
      }
      doc.text(line, margin, currentY);
      currentY += 6;
    }
  };

  // Generate full PDF
  addHeader();
  addInvoiceInfo();
  addCustomerAndPaymentInfo();
  addItemsTable();
  addSummaryAndTerms();
  doc.save(`rechnung-${orderData.invoice.invoiceId}.pdf`);
}
