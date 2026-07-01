// Mock data for INDUS FASHION WhatsApp chatbot demo.
// In production this would live in Google Sheets / a real DB, matching
// the same free-tier pattern used across Sham's other bots.

export const BRAND_NAME = "Indus Fashion";
export const WEBSITE_URL = "https://shamlal.pythonanywhere.com/";

export const PRODUCTS = [
  {
    id: "IF-101",
    name: "Embroidered Lawn 3-Piece",
    price: "PKR 6,500",
    sizes: ["S", "M", "L", "XL"],
    category: "Unstitched",
  },
  {
    id: "IF-102",
    name: "Chiffon Party Wear Kurti",
    price: "PKR 4,200",
    sizes: ["S", "M", "L"],
    category: "Stitched",
  },
  {
    id: "IF-103",
    name: "Classic Black Abaya",
    price: "PKR 5,800",
    sizes: ["S", "M", "L", "XL", "XXL"],
    category: "Abaya",
  },
  {
    id: "IF-104",
    name: "Men's Formal Wash & Wear",
    price: "PKR 3,900",
    sizes: ["38", "40", "42", "44"],
    category: "Men",
  },
];

// Sample order records — keyed by order number a customer would type in.
export const ORDERS = {
  "IF1042": {
    orderNo: "IF1042",
    item: "Embroidered Lawn 3-Piece (M)",
    status: "Shipped",
    courier: "TCS",
    trackingId: "TCS784521PK",
    eta: "2 days",
    placedOn: "2026-06-28",
  },
  "IF1051": {
    orderNo: "IF1051",
    item: "Classic Black Abaya (L)",
    status: "Confirmed",
    courier: "Leopards",
    trackingId: "—",
    eta: "4 days",
    placedOn: "2026-06-30",
  },
  "IF1039": {
    orderNo: "IF1039",
    item: "Chiffon Party Wear Kurti (S)",
    status: "Delivered",
    courier: "TCS",
    trackingId: "TCS778102PK",
    eta: "Delivered on 2026-06-27",
    placedOn: "2026-06-22",
  },
};

export const FAQS = [
  { q: "delivery time", a: "Standard delivery takes 3-5 working days across Pakistan. Karachi/Hyderabad usually 2-3 days." },
  { q: "payment methods", a: "We accept Cash on Delivery (COD) and bank transfer. Advance payment required for customized orders." },
  { q: "return policy", a: "Unstitched items can be returned within 3 days if unused with tags intact. Stitched/custom items are non-returnable unless defective." },
  { q: "exchange policy", a: "Size exchange available within 5 days of delivery, subject to stock availability. Customer bears return shipping." },
  { q: "size guide", a: "We follow standard PK sizing: S (36), M (38), L (40), XL (42), XXL (44). DM us your bust/waist/hip in inches for exact fitting." },
  { q: "shipping charges", a: "Free delivery on orders above PKR 5,000. Below that, a flat PKR 200 applies nationwide." },
];

// Business hours (Pakistan Standard Time)
export const BUSINESS_HOURS = { start: 10, end: 22 }; // 10 AM – 10 PM
