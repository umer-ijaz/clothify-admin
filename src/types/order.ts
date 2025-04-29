export interface Order {
  paymentMethod(paymentMethod: any): import("react").ReactNode;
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
    time(time: any): import("react").ReactNode;
    lastFour(lastFour: any): import("react").ReactNode;
    cardType(cardType: any): import("react").ReactNode;
    date: string;
    expectedDelivery: string;
    status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
    transactionId: string;
    paymentMethod: string;
  };
  subtotal: number;
  status:string;
  tax: number;
  total: number;
}
