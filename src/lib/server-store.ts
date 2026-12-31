import { INITIAL_PRODUCTS, INITIAL_STOCK } from "./catalog";
import { createAdminSupabase, isSupabaseConfigured } from "./supabase";
import {
  CallbackRequest,
  OrderRecord,
  Product,
  ProductWithAvailability,
  ShelfLocation,
  StaffMember,
  StockConfidence,
  StockRecord,
  StockSource,
  StockStatus,
} from "./types";

/**
 * Server-side store backed by Supabase when configured, with an in-memory
 * fallback so local demos and tests work immediately without external keys.
 */
interface MemoryStore {
  products: Product[];
  stock: Map<string, StockRecord>;
  orders: OrderRecord[];
  callbacks: CallbackRequest[];
  staff: StaffMember[];
  showOnlyXLeft: boolean;
  lastShelfCheckLabel: string;
}

const globalForKirana = globalThis as unknown as { __kiranaStore?: MemoryStore };

function computeStatus(qty: number, threshold: number): StockStatus {
  if (qty <= 0) return "out_of_stock";
  if (qty <= threshold) return "low_stock";
  return "in_stock";
}

function getMemoryStore(): MemoryStore {
  if (!globalForKirana.__kiranaStore) {
    const stockMap = new Map<string, StockRecord>();
    for (const s of INITIAL_STOCK) {
      stockMap.set(s.productId, { ...s });
    }
    globalForKirana.__kiranaStore = {
      products: [...INITIAL_PRODUCTS],
      stock: stockMap,
      orders: [
        {
          id: "ord-demo-1001",
          orderNumber: "KRN-1042",
          customerName: "Ramesh Verma",
          phone: "98XXXXXX12",
          address: "House 24, Lane 3, [Area]",
          pincode: "110001",
          items: [
            { productId: "atta-5kg", name: "Aashirvaad Shudh Chakki Atta", unit: "5 kg", price: 248, mrp: 285, quantity: 1 },
            { productId: "toor-dal-1kg", name: "Unpolished Toor / Arhar Dal", unit: "1 kg", price: 164, mrp: 190, quantity: 2 },
          ],
          subtotal: 576,
          deliveryFee: 0,
          discount: 0,
          total: 576,
          paymentMethod: "UPI",
          deliverySlot: "Evening (5:00 PM – 7:00 PM)",
          unavailablePref: "call_me",
          status: "packing",
          createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
        },
        {
          id: "ord-demo-1002",
          orderNumber: "KRN-1041",
          customerName: "Meena Sharma",
          phone: "98XXXXXX45",
          address: "Flat 302, Park View, [Area]",
          pincode: "110001",
          items: [
            { productId: "ration-pack-1", name: "Single / Student Monthly Ration Pack", unit: "12-item kit", price: 1149, mrp: 1320, quantity: 1 },
          ],
          subtotal: 1149,
          deliveryFee: 0,
          discount: 50,
          total: 1099,
          paymentMethod: "COD",
          deliverySlot: "Morning Mid (10:00 AM – 12:30 PM)",
          unavailablePref: "send_substitute",
          status: "out_for_delivery",
          createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
        },
      ],
      callbacks: [
        {
          id: "cb-1",
          customerName: "Anita Gupta",
          phone: "98XXXXXX77",
          message: "Do you have 10 kg Sharbati atta sack in stock today?",
          preferredTime: "Within 15 mins",
          topic: "Is this item in stock?",
          status: "pending",
          createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
        },
      ],
      staff: [
        { id: "staff-owner", email: "owner@kiranashop.local", name: "[Owner Name]", role: "owner", languages: "Hindi, English", isActive: true },
        { id: "staff-sunita", email: "sunita@kiranashop.local", name: "Sunita", role: "staff", languages: "Hindi, Hinglish", isActive: true },
      ],
      showOnlyXLeft: true,
      lastShelfCheckLabel: "Today, 10:30 AM",
    };
  }
  return globalForKirana.__kiranaStore;
}

export async function getPublicCatalog(): Promise<ProductWithAvailability[]> {
  const mem = getMemoryStore();

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      const [{ data: prodRows }, { data: stockRows }] = await Promise.all([
        admin.from("products").select("*").eq("is_active", true),
        admin.from("public_stock_status").select("*"),
      ]);
      if (prodRows && prodRows.length > 0) {
        const stMap = new Map<string, { status: StockStatus; low_stock_remaining: number | null }>();
        for (const row of stockRows ?? []) {
          stMap.set(row.product_id, {
            status: row.status as StockStatus,
            low_stock_remaining: row.low_stock_remaining,
          });
        }
        return prodRows.map((p) => {
          const st = stMap.get(p.id);
          return {
            id: p.id,
            name: p.name,
            nameHi: p.name_hi,
            brand: p.brand,
            size: p.size,
            unit: p.unit,
            price: p.price,
            mrp: p.mrp,
            category: p.category,
            image: p.image_url,
            backImage: p.back_image_url ?? undefined,
            description: p.description,
            descriptionHi: p.description_hi,
            shelfLife: p.shelf_life,
            defaultLocation: p.default_location as ShelfLocation,
            featured: p.featured,
            popular: true,
            stockStatus: st?.status ?? "in_stock",
            lowStockRemaining: st?.low_stock_remaining ?? null,
          };
        });
      }
    }
  }

  return mem.products.map((p) => {
    const st = mem.stock.get(p.id);
    const status = st?.status ?? "in_stock";
    const lowStockRemaining =
      mem.showOnlyXLeft && status === "low_stock" && (st?.quantity ?? 0) > 0
        ? st!.quantity
        : null;
    return {
      ...p,
      stockStatus: status,
      lowStockRemaining,
    };
  });
}

export async function getOwnerInventorySnapshot() {
  const mem = getMemoryStore();
  const stockList = Array.from(mem.stock.values());
  return {
    products: mem.products,
    stock: stockList,
    orders: mem.orders,
    callbacks: mem.callbacks,
    staff: mem.staff,
    showOnlyXLeft: mem.showOnlyXLeft,
    lastShelfCheckLabel: mem.lastShelfCheckLabel,
  };
}

export async function updateStockBatch(
  updates: Array<{
    productId: string;
    quantity: number;
    location?: ShelfLocation;
    lowStockThreshold?: number;
    source: StockSource;
    confidence: StockConfidence;
    updatedBy: string;
  }>
) {
  const mem = getMemoryStore();
  const nowStr = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const stamp = `Today, ${nowStr}`;

  for (const u of updates) {
    const existing = mem.stock.get(u.productId);
    const threshold = u.lowStockThreshold ?? existing?.lowStockThreshold ?? 3;
    const qty = Math.max(0, Math.round(u.quantity));
    const status = computeStatus(qty, threshold);
    const next: StockRecord = {
      productId: u.productId,
      quantity: qty,
      unit: existing?.unit ?? "packets",
      location: u.location ?? existing?.location ?? "Counter",
      lowStockThreshold: threshold,
      status,
      lastUpdated: stamp,
      updatedBy: u.updatedBy,
      source: u.source,
      confidence: u.confidence,
    };
    mem.stock.set(u.productId, next);

    if (isSupabaseConfigured()) {
      const admin = createAdminSupabase();
      if (admin) {
        await admin.from("stock").upsert({
          product_id: next.productId,
          quantity: next.quantity,
          unit: next.unit,
          location: next.location,
          low_stock_threshold: next.lowStockThreshold,
          status: next.status,
          last_updated: new Date().toISOString(),
          updated_by: next.updatedBy,
          source: next.source,
          confidence: next.confidence,
        });
      }
    }
  }

  mem.lastShelfCheckLabel = stamp;
  return { updatedCount: updates.length, lastShelfCheckLabel: stamp };
}

export async function setShowOnlyXLeft(val: boolean) {
  const mem = getMemoryStore();
  mem.showOnlyXLeft = val;
  if (isSupabaseConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      await admin.from("shop_settings").update({ show_only_x_left: val }).eq("id", 1);
    }
  }
  return { showOnlyXLeft: val };
}

export async function createOrderRecord(
  input: Omit<OrderRecord, "id" | "orderNumber" | "status" | "createdAt">
): Promise<{ ok: true; order: OrderRecord } | { ok: false; outOfStockIds: string[] }> {
  const mem = getMemoryStore();
  const outOfStockIds: string[] = [];

  for (const item of input.items) {
    const st = mem.stock.get(item.productId);
    if (st && st.quantity < item.quantity) {
      outOfStockIds.push(item.productId);
    }
  }

  if (outOfStockIds.length > 0) {
    return { ok: false, outOfStockIds };
  }

  // Deduct stock
  for (const item of input.items) {
    const st = mem.stock.get(item.productId);
    if (st) {
      const newQty = Math.max(0, st.quantity - item.quantity);
      mem.stock.set(item.productId, {
        ...st,
        quantity: newQty,
        status: computeStatus(newQty, st.lowStockThreshold),
        lastUpdated: "Just now",
        updatedBy: "Order",
        source: "order",
      });
    }
  }

  const orderNumber = `KRN-${Math.floor(1050 + Math.random() * 8900)}`;
  const order: OrderRecord = {
    ...input,
    id: `ord-${Date.now()}`,
    orderNumber,
    status: "received",
    createdAt: new Date().toISOString(),
  };

  mem.orders.unshift(order);

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      await admin.from("orders").insert({
        order_number: order.orderNumber,
        customer_name: order.customerName,
        phone: order.phone,
        address: order.address,
        pincode: order.pincode,
        items_json: order.items,
        subtotal: order.subtotal,
        delivery_fee: order.deliveryFee,
        discount: order.discount,
        total: order.total,
        payment_method: order.paymentMethod,
        delivery_slot: order.deliverySlot,
        unavailable_pref: order.unavailablePref,
        status: order.status,
      });
    }
  }

  return { ok: true, order };
}

export async function findOrderByNumber(orderNumber: string): Promise<OrderRecord | null> {
  const mem = getMemoryStore();
  const clean = orderNumber.trim().toUpperCase();
  const found = mem.orders.find((o) => o.orderNumber.toUpperCase() === clean);
  if (found) return found;

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      const { data } = await admin
        .from("orders")
        .select("*")
        .ilike("order_number", clean)
        .maybeSingle();
      if (data) {
        return {
          id: data.id,
          orderNumber: data.order_number,
          customerName: data.customer_name,
          phone: data.phone,
          address: data.address,
          pincode: data.pincode,
          items: data.items_json,
          subtotal: data.subtotal,
          deliveryFee: data.delivery_fee,
          discount: data.discount,
          total: data.total,
          paymentMethod: data.payment_method,
          deliverySlot: data.delivery_slot,
          unavailablePref: data.unavailable_pref,
          status: data.status,
          createdAt: data.created_at,
        };
      }
    }
  }
  return null;
}

export async function updateOrderStatus(orderNumber: string, status: OrderRecord["status"]) {
  const mem = getMemoryStore();
  const ord = mem.orders.find((o) => o.orderNumber === orderNumber);
  if (ord) ord.status = status;
  return ord ?? null;
}

export async function addCallbackRequest(
  cb: Omit<CallbackRequest, "id" | "status" | "createdAt">
): Promise<CallbackRequest> {
  const mem = getMemoryStore();
  const created: CallbackRequest = {
    ...cb,
    id: `cb-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  mem.callbacks.unshift(created);
  return created;
}

export async function addStaffMember(staff: Omit<StaffMember, "id" | "isActive">) {
  const mem = getMemoryStore();
  const member: StaffMember = {
    ...staff,
    id: `staff-${Date.now()}`,
    isActive: true,
  };
  mem.staff.push(member);
  return member;
}
