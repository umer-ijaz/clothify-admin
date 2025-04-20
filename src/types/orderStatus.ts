// src/types/orderTypes.ts
export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface Order {
  // ... other order properties
  paymentDetails: {
    status: OrderStatus;
    // ... other payment details
  };
}
