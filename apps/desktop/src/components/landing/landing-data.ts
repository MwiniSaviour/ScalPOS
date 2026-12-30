export type FaqItem = {
  id: string;
  q: string;
  a: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "offline",
    q: "Does ScalFin work without internet?",
    a: "Yes. Sales, stock, customer balances and receipts work offline on your device. On cloud plans, changes sync automatically when data returns.",
  },
  {
    id: "one-account",
    q: "What can I manage from one account?",
    a: "Several businesses and a personal finance app. Choose retail, pharmacy, restaurant, salon or personal finance, each with its own subscription and isolated data.",
  },
  {
    id: "payments",
    q: "How do payments and customer credit work?",
    a: "Record cash with automatic change, Mobile Money with a reference, card, or split tenders. Attach a customer to track part payments until the balance is settled.",
  },
  {
    id: "hardware",
    q: "Do I need special POS hardware?",
    a: "No. Use an Android phone, tablet or Windows desktop. Your camera scans barcodes and takes product photos, and you can pair a 58mm or 80mm Bluetooth thermal printer.",
  },
  {
    id: "billing",
    q: "What happens during the free trial?",
    a: "Each app starts with a 7-day free trial, with no card required. Standard is ₵120 a year and Enterprise is ₵360 a year, billed yearly through Paystack.",
  },
  {
    id: "personal-finance",
    q: "Is personal finance available on desktop?",
    a: "No. Personal finance is mobile only. Use your phone to track funds, expenses, budgets and savings goals. Windows is for the point-of-sale and business app.",
  },
];

export type Plan = {
  id: "standard" | "enterprise";
  name: string;
  price: number;
  monthly: number;
  blurb: string;
  features: string[];
  recommended?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "standard",
    name: "Standard",
    price: 120,
    monthly: 10,
    blurb: "For one shop and one operator.",
    features: [
      "Offline register, receipts and inventory",
      "Cash, Mobile Money, card and split payments",
      "Camera barcode scanning and Bluetooth receipts",
      "Customer credit and low-stock alerts",
      "Automatic cloud backup on one active device",
      "Single owner account",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 360,
    monthly: 30,
    blurb: "For busier counters and growing teams.",
    recommended: true,
    features: [
      "Everything in Standard",
      "Unlimited counters and desktop access",
      "Owner, supervisor and cashier roles",
      "Real-time sync across devices with conflict review",
      "Remote sale and low-stock notifications",
      "Real-time cloud backup",
    ],
  },
];
