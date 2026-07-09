export type PaymentMethod = "cash" | "upi" | "card";
export type PosAction = "scan" | "clear_cart" | "checkout";

export type CartItem = {
  item_code: string;
  product_name: string;
  price: string;
  tax_category: string;
  tax_rate: string;
  tax_amount: string;
  line_total: string;
};

export type CartTotals = {
  subtotal: string;
  tax_total: string;
  grand_total: string;
};

export type CartState = {
  event: "cart";
  items: CartItem[];
  totals: CartTotals;
  item_count: number;
  last_scanned?: CartItem | null;
  message?: string | null;
};

export type InvoiceReceipt = {
  event: "invoice";
  invoice_number: string;
  items: CartItem[];
  totals: CartTotals;
  payment_method: PaymentMethod;
  amount_tendered: string;
  change_due: string;
  item_count: number;
  message: string;
  cart: CartState;
};

export type ErrorState = {
  event: "error";
  error: string;
  item_code?: string | null;
};

export type PosMessage =
  | { action: "scan"; item_code: string }
  | { action: "clear_cart" }
  | { action: "checkout"; payment_method: PaymentMethod; amount_tendered?: string };

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

export const EMPTY_CART: CartState = {
  event: "cart",
  items: [],
  totals: {
    subtotal: "0.00",
    tax_total: "0.00",
    grand_total: "0.00",
  },
  item_count: 0,
  last_scanned: null,
  message: "Connecting to POS server...",
};
