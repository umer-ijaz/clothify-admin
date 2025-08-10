export interface Order {
  id: string;
  userId: string;
  createdAt: string;
  items: Array<{
    id: string;
    image: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  customerInfo: {
    name: string;
    email: string;
    address: string;
    city: string;
    phone: string;
    country?: string;
    postcode?: string;
    companyName?: string;
    deliveryPreferences?: string;
    deliveryNotes?: string;
    accessCodes?: string;
  };
  subtotal: number;
  promoCode: string | null;
  promoDiscount: number | 0;
  tax: number;
  deliveryFee: number;
  total: number;
  invoice: {
    invoiceId: string;
    details: string;
    date: string;
  };
  paymentMethod: string;
  paymentDetails: {
    transactionId: string;
    date: string;
    time?: string;
    status: string;
    expectedDelivery?: string;
  };
  deliveryMethod: string;
  status:
    | "Pending"
    | "Processing"
    | "Shipped"
    | "Delivered"
    | "Cancelled"
    | "Picked up"
    | "Ready to Pick Up"
    | "Ready to Pick Up";
}
