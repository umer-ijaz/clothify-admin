export interface Order {
  id: string;
  userId: string;
  createdAt: string;
  customerInfo: {
    address: string;
    apartment: string;
    city: string;
    email: string;
    name: string;
    phone: string;
  };
  deliveryFee: number;
  invoice: {
    date: string;
    details: string;
    invoiceId: string;
  };
  items: Array<{
    id: string;
    image: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  paymentDetails: {
    date: string;
    expectedDelivery: string;
    status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
    transactionId: string;
    paymentMethod: string;
  };
  subtotal: number;
  tax: number;
  total: number;
}
