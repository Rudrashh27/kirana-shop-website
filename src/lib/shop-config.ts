export interface DeliveryZone {
  pincode: string;
  areaName: string;
  areaNameHi: string;
  etaText: string;
  etaTextHi: string;
  deliveryCharge: number;
  freeAbove: number;
  sameDayCutoff: string;
}

export interface DeliverySlotOption {
  id: string;
  label: string;
  labelHi: string;
  window: string;
  availability: "Available" | "Filling fast" | "Full";
  availabilityHi: string;
  spotsLeft: number;
}

export const SHOP_CONFIG = {
  shopName: process.env.NEXT_PUBLIC_SHOP_NAME || "[Shop Name]",
  ownerName: process.env.NEXT_PUBLIC_OWNER_NAME || "[Owner Name]",
  area: process.env.NEXT_PUBLIC_SHOP_AREA || "[Area]",
  primaryPincode: process.env.NEXT_PUBLIC_SHOP_PINCODE || "[Pincode]",
  phone: process.env.NEXT_PUBLIC_SHOP_PHONE || "[Phone]",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "[WhatsApp Number]",
  fssaiNumber: process.env.NEXT_PUBLIC_FSSAI_NUMBER || "[FSSAI/License Number]",
  sinceYear: process.env.NEXT_PUBLIC_SINCE_YEAR || "[Since Year]",
  address: "Shop No. 4, Main Market Lane, [Area], [Pincode]",
  hours: {
    openHour: 7,
    closeHour: 22,
    display: "7:00 AM – 10:00 PM (Daily)",
    displayHi: "सुबह 7:00 – रात 10:00 (रोज़ाना)",
  },
  freeDeliveryThreshold: 499,
  standardDeliveryFee: 25,
  couponCodes: {
    RATION50: { discount: 50, minSubtotal: 999, label: "₹50 off on ₹999+ ration" },
    KIRANA25: { discount: 25, minSubtotal: 499, label: "₹25 off on ₹499+ basket" },
  } as Record<string, { discount: number; minSubtotal: number; label: string }>,
  staffRoster: [
    {
      name: "[Owner Name]",
      role: "Owner & Ration Advisor",
      roleHi: "दुकान मालिक और राशन सलाहकार",
      languages: "Hindi, English",
      photo: "/images/owner.webp",
      note: "Checks grain quality personally every morning.",
      noteHi: "हर सुबह अनाज की क्वालिटी खुद जांचते हैं।",
    },
    {
      name: "Sunita Devi",
      role: "Counter & Packing Staff",
      roleHi: "काउंटर और पैकिंग स्टाफ",
      languages: "Hindi, Hinglish",
      photo: "/images/shelf-aisle.webp",
      note: "Packs monthly ration lists accurately & handles calls.",
      noteHi: "महीने की राशन लिस्ट ध्यान से पैक करती हैं।",
    },
    {
      name: "Raju",
      role: "Scooter Delivery Partner",
      roleHi: "स्कूटर डिलीवरी पार्टनर",
      languages: "Hindi",
      photo: "/images/delivery-scooter.webp",
      note: "Covers all nearby lanes & apartment gates.",
      noteHi: "आस-पास की सभी गलियों और सोसायटी में डिलीवरी।",
    },
  ],
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    pincode: "110001",
    areaName: "[Area] Main Market & Lanes 1–6",
    areaNameHi: "[Area] मुख्य बाज़ार और गली 1–6",
    etaText: "Delivered in 45–60 mins",
    etaTextHi: "45–60 मिनट में डिलीवरी",
    deliveryCharge: 20,
    freeAbove: 499,
    sameDayCutoff: "8:30 PM",
  },
  {
    pincode: "110002",
    areaName: "Shanti Nagar & Old Post Office Road",
    areaNameHi: "शांति नगर और पुराना डाकघर रोड",
    etaText: "Delivered today, 6–8 PM",
    etaTextHi: "आज शाम 6–8 बजे डिलीवरी",
    deliveryCharge: 25,
    freeAbove: 499,
    sameDayCutoff: "7:30 PM",
  },
  {
    pincode: "110003",
    areaName: "Gandhi Colony & School Enclave",
    areaNameHi: "गांधी कॉलोनी और स्कूल एन्क्लेव",
    etaText: "Delivered today, 6–8 PM",
    etaTextHi: "आज शाम 6–8 बजे डिलीवरी",
    deliveryCharge: 30,
    freeAbove: 499,
    sameDayCutoff: "7:00 PM",
  },
  {
    pincode: "110004",
    areaName: "Station Chowk & Park View Flats",
    areaNameHi: "स्टेशन चौक और पार्क व्यू फ्लैट्स",
    etaText: "Morning & Evening Slot",
    etaTextHi: "सुबह और शाम के स्लॉट",
    deliveryCharge: 30,
    freeAbove: 599,
    sameDayCutoff: "6:30 PM",
  },
];

export const DELIVERY_SLOTS: DeliverySlotOption[] = [
  {
    id: "morning-1",
    label: "Morning Early (7:30 AM – 9:30 AM)",
    labelHi: "सुबह जल्दी (7:30 – 9:30 बजे)",
    window: "7:30 AM – 9:30 AM",
    availability: "Available",
    availabilityHi: "उपलब्ध",
    spotsLeft: 7,
  },
  {
    id: "morning-2",
    label: "Morning Mid (10:00 AM – 12:30 PM)",
    labelHi: "सुबह (10:00 – 12:30 बजे)",
    window: "10:00 AM – 12:30 PM",
    availability: "Filling fast",
    availabilityHi: "तेज़ी से भर रहा है",
    spotsLeft: 2,
  },
  {
    id: "evening-1",
    label: "Evening (5:00 PM – 7:00 PM)",
    labelHi: "शाम (5:00 – 7:00 बजे)",
    window: "5:00 PM – 7:00 PM",
    availability: "Available",
    availabilityHi: "उपलब्ध",
    spotsLeft: 6,
  },
  {
    id: "evening-2",
    label: "Evening Late (7:00 PM – 9:00 PM)",
    labelHi: "देर शाम (7:00 – 9:00 बजे)",
    window: "7:00 PM – 9:00 PM",
    availability: "Available",
    availabilityHi: "उपलब्ध",
    spotsLeft: 9,
  },
];

export function checkPincodeZone(pincode: string): {
  deliverable: boolean;
  zone?: DeliveryZone;
} {
  const clean = pincode.trim();
  if (!clean) return { deliverable: false };
  // Always match placeholder primaryPincode if configured or sample 110001-110004
  if (clean === SHOP_CONFIG.primaryPincode) {
    return { deliverable: true, zone: DELIVERY_ZONES[0] };
  }
  const found = DELIVERY_ZONES.find((z) => z.pincode === clean);
  if (found) return { deliverable: true, zone: found };
  return { deliverable: false };
}

export function isShopCurrentlyOpen(override?: boolean | null): boolean {
  if (typeof override === "boolean") return override;
  // Use IST (UTC+5:30) check in browser/server
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 3600000);
  const hour = ist.getHours();
  return hour >= SHOP_CONFIG.hours.openHour && hour < SHOP_CONFIG.hours.closeHour;
}

export function buildWhatsAppLink(message: string): string {
  const raw = SHOP_CONFIG.whatsappNumber.replace(/[^\d]/g, "");
  const phone = raw.length >= 10 ? raw : "919876543210";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildTelLink(): string {
  const raw = SHOP_CONFIG.phone.replace(/[^\d+]/g, "");
  return `tel:${raw.length >= 7 ? raw : "+919876543210"}`;
}
