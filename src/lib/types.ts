export type Language = "en" | "hi";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type StockSource = "photo" | "manual" | "voice" | "order" | "closing_check";

export type StockConfidence = "confirmed" | "guessed";

export type ShelfLocation =
  | "Atta & Rice rack"
  | "Dal shelf"
  | "Oil & Ghee shelf"
  | "Masala rack"
  | "Dairy fridge"
  | "Snacks rack"
  | "Storage room/godown"
  | "Counter"
  | "Other";

export interface CategoryAisle {
  slug: string;
  name: string;
  nameHi: string;
  tagline: string;
  taglineHi: string;
  accentBg: string;
  accentBorder: string;
  emoji: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  nameHi: string;
  brand: string;
  size: string;
  unit: string;
  price: number;
  mrp: number;
  category: string;
  image: string;
  backImage?: string;
  description: string;
  descriptionHi: string;
  shelfLife: string;
  defaultLocation: ShelfLocation;
  featured?: boolean;
  popular?: boolean;
  barcode?: string;
  looseSold?: boolean;
  frequentlyBoughtWith?: string[];
}

export interface StockRecord {
  productId: string;
  quantity: number;
  unit: string;
  location: ShelfLocation;
  lowStockThreshold: number;
  status: StockStatus;
  lastUpdated: string;
  updatedBy: string;
  source: StockSource;
  confidence: StockConfidence;
}

export interface ProductWithAvailability extends Product {
  stockStatus: StockStatus;
  lowStockRemaining: number | null;
}

export interface BasketItem {
  productId: string;
  name: string;
  nameHi: string;
  brand: string;
  unit: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  mrp: number;
  quantity: number;
}

export type OrderStatus =
  | "received"
  | "packing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: "UPI" | "Card" | "COD";
  deliverySlot: string;
  unavailablePref: "call_me" | "send_substitute";
  status: OrderStatus;
  createdAt: string;
}

export interface DetectedShelfItem {
  id: string;
  productId?: string;
  item_name: string;
  brand: string;
  size: string;
  detected_count: number;
  confidence: "high" | "medium" | "low";
  confirmed?: boolean;
  removed?: boolean;
  markedFinished?: boolean;
}

export interface CallbackRequest {
  id: string;
  customerName: string;
  phone: string;
  message: string;
  preferredTime: string;
  topic?: string;
  status: "pending" | "called" | "resolved";
  createdAt: string;
}

export interface StaffMember {
  id: string;
  email: string;
  name: string;
  role: "owner" | "staff";
  languages: string;
  isActive: boolean;
}
