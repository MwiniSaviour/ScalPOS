export type CurveMilestoneId = "start" | "sell" | "collect" | "scale";

export type CurveMilestone = {
  id: CurveMilestoneId;
  title: string;
  description: string;
  outcomeMetric: string;
  color: string;
  glowColor: string;
  /** SVG coordinates along the 1200x260 rising curve canvas */
  cx: number;
  cy: number;
};

export const RISING_MILESTONES: CurveMilestone[] = [
  {
    id: "start",
    title: "Start",
    description:
      "Set up a business or personal finance app in minutes. Add products with photos and barcodes on your phone, or record your starting funds. Each app keeps its own data.",
    outcomeMetric: "2 min setup",
    color: "#60a5fa",
    glowColor: "rgba(96, 165, 250, 0.32)",
    cx: 155,
    cy: 204,
  },
  {
    id: "sell",
    title: "Sell",
    description:
      "Ring up sales with tap-to-add tiles, camera barcode scanning, discounts, and Bluetooth receipts. The mobile app is a portable register for faster checkout wherever you work.",
    outcomeMetric: "2.4s checkout",
    color: "#a78bfa",
    glowColor: "rgba(167, 139, 250, 0.32)",
    cx: 450,
    cy: 174,
  },
  {
    id: "collect",
    title: "Collect",
    description:
      "Record Cash, Mobile Money, and Card payments, split tenders, and track customer credit. Daily reports show sales, payments, and the products that move fastest.",
    outcomeMetric: "98.6% collected",
    color: "#fb923c",
    glowColor: "rgba(251, 146, 60, 0.32)",
    cx: 745,
    cy: 116,
  },
  {
    id: "scale",
    title: "Scale",
    description:
      "Add more apps to one account — retail, pharmacy, restaurant, salon, or personal finance — and switch between them at any time. Each app has its own subscription.",
    outcomeMetric: "+34% net margin",
    color: "#34d399",
    glowColor: "rgba(52, 211, 153, 0.36)",
    cx: 1040,
    cy: 38,
  },
];

export type HeroPreviewTabId =
  | "home"
  | "register"
  | "checkout"
  | "inventory"
  | "customers"
  | "reports"
  | "staff"
  | "finance";

export type HeroPreviewTab = {
  id: HeroPreviewTabId;
  label: string;
  route: string;
};

export const HERO_PREVIEW_TABS: HeroPreviewTab[] = [
  { id: "home", label: "Home", route: "/home" },
  { id: "register", label: "Register", route: "/sell" },
  { id: "checkout", label: "Payments", route: "/pay" },
  { id: "inventory", label: "Inventory", route: "/inventory" },
  { id: "customers", label: "Customers", route: "/customers" },
  { id: "reports", label: "Reports", route: "/reports" },
  { id: "staff", label: "Staff", route: "/staff" },
  { id: "finance", label: "Personal finance", route: "/home" },
];

export type DemoProduct = {
  id: string;
  name: string;
  category: "Electronics" | "Groceries" | "Home & Kitchen" | "Clothing" | "Personal Care";
  categoryColor: string;
  cost: number;
  price: number;
  stock: number;
  lowStockAt: number;
  unit: string;
  sku: string;
  barcode: string;
  imageUrl: string;
};

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "p_earbuds",
    name: "Wireless Earbuds",
    category: "Electronics",
    categoryColor: "#4c8dff",
    cost: 55,
    price: 85,
    stock: 42,
    lowStockAt: 10,
    unit: "pcs",
    sku: "ELEC-001",
    barcode: "GD1111101",
    imageUrl: "/products/earbuds.jpg",
  },
  {
    id: "p_rice",
    name: "Rice 5kg",
    category: "Groceries",
    categoryColor: "#34d399",
    cost: 95,
    price: 120,
    stock: 39,
    lowStockAt: 10,
    unit: "bag",
    sku: "GROC-001",
    barcode: "GD2222201",
    imageUrl: "/products/rice.jpg",
  },
  {
    id: "p_charger",
    name: "Phone Charger 20W",
    category: "Electronics",
    categoryColor: "#4c8dff",
    cost: 28,
    price: 45,
    stock: 96,
    lowStockAt: 15,
    unit: "pcs",
    sku: "ELEC-002",
    barcode: "GD1111102",
    imageUrl: "/products/charger.jpg",
  },
  {
    id: "p_oil",
    name: "Cooking Oil 1L",
    category: "Groceries",
    categoryColor: "#34d399",
    cost: 25,
    price: 32,
    stock: 58,
    lowStockAt: 12,
    unit: "ltr",
    sku: "GROC-002",
    barcode: "GD2222202",
    imageUrl: "/products/oil.jpg",
  },
  {
    id: "p_powerbank",
    name: "Power Bank 10,000mAh",
    category: "Electronics",
    categoryColor: "#4c8dff",
    cost: 85,
    price: 120,
    stock: 27,
    lowStockAt: 8,
    unit: "pcs",
    sku: "ELEC-003",
    barcode: "GD1111103",
    imageUrl: "/products/powerbank.jpg",
  },
  {
    id: "p_indomie",
    name: "Indomie Noodles",
    category: "Groceries",
    categoryColor: "#34d399",
    cost: 2.2,
    price: 3.5,
    stock: 240,
    lowStockAt: 50,
    unit: "pack",
    sku: "GROC-003",
    barcode: "GD2222203",
    imageUrl: "/products/noodles.jpg",
  },
  {
    id: "p_jeans",
    name: "Denim Jeans",
    category: "Clothing",
    categoryColor: "#a78bfa",
    cost: 120,
    price: 180,
    stock: 6,
    lowStockAt: 6,
    unit: "pcs",
    sku: "CLOTH-001",
    barcode: "GD4444401",
    imageUrl: "/products/jeans.jpg",
  },
  {
    id: "p_soap",
    name: "Bathing Soap",
    category: "Personal Care",
    categoryColor: "#f4586e",
    cost: 6.5,
    price: 10,
    stock: 130,
    lowStockAt: 25,
    unit: "pcs",
    sku: "CARE-002",
    barcode: "GD5555502",
    imageUrl: "/products/soap.jpg",
  },
];

export type TestimonialItem = {
  id: string;
  quote: string;
  name: string;
  role: string;
  shopName: string;
  location: string;
  metricLabel: string;
  metricValue: string;
};

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "Before ScalFin, customers who bought on part-payment were written in a notebook that got torn or misplaced. In our first six weeks we recovered over ₵3,800 in outstanding balances, and evening cash counting dropped from 45 minutes to under 3.",
    name: "Ama Serwaa Mensah",
    role: "Owner",
    shopName: "Provisions shop",
    location: "Osu, Accra",
    metricLabel: "Credit recovered in 6 weeks",
    metricValue: "₵3,840",
  },
  {
    id: "t2",
    quote:
      "In Adum, mobile data can drop right when five customers are waiting to pay via MTN MoMo and cash. ScalFin never stalls—cashiers scan barcodes with the phone camera, print the Bluetooth receipt immediately, and everything syncs once signal returns.",
    name: "Kwame Boateng",
    role: "Managing Director",
    shopName: "Adum Tech Hub",
    location: "Adum, Kumasi",
    metricLabel: "Counter checkout speed",
    metricValue: "3.4× faster",
  },
  {
    id: "t3",
    quote:
      "We used to realize fast-moving items were finished only when a customer asked for them. Now we get a low-stock alert the moment sugar, cooking oil, or sanitizers hit our minimum threshold.",
    name: "Esi Appiah-Korang",
    role: "Proprietor",
    shopName: "Grace Care & Mini-Mart",
    location: "East Legon, Accra",
    metricLabel: "Reduction in stockouts",
    metricValue: "72%",
  },
  {
    id: "t4",
    quote:
      "Separate Owner, Supervisor, and Cashier roles changed how I run my two stalls. My attendants ring up sales and log stock arrivals while I get live notifications for completed orders and review payment mix from home.",
    name: "Yaw Darko",
    role: "Store Owner",
    shopName: "Market Circle Apparel",
    location: "Takoradi",
    metricLabel: "Monthly shrinkage saved",
    metricValue: "₵1,950",
  },
];

export type FaqItem = {
  id: string;
  q: string;
  a: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    q: "Does ScalFin work without internet or mobile data?",
    a: "Yes. ScalFin is offline-first. Your catalog, orders, customer balances, and order history are stored on the device, and product photos are compressed and kept locally. You can ring up sales, scan barcodes, adjust stock, and print Bluetooth receipts without a connection. On cloud plans, changes queue in an offline outbox and sync automatically when data returns.",
  },
  {
    id: "faq-2",
    q: "How do payments, split tenders, and customer credit work?",
    a: "At checkout (/pay), you can record a full payment in Cash (with automatic change calculation), Mobile Money (with a transaction reference), or Card. If a customer pays partly in Cash and partly by Mobile Money, add both lines to the same order. For part-paid or credit sales, attach a customer profile and ScalFin tracks the unpaid balance until it is settled.",
  },
  {
    id: "faq-3",
    q: "Do I need dedicated POS hardware or barcode scanners?",
    a: "No. The mobile app runs on Android phones and tablets, and the Windows app is available for the business side. Your device camera scans barcodes and captures product photos. For printed receipts, pair a standard 58mm or 80mm Bluetooth ESC/POS thermal printer, or share digital receipts directly with customers.",
  },
  {
    id: "faq-4",
    q: "What happens if two staff members edit the same product while offline?",
    a: "On the Enterprise plan, if two devices change the same record while offline, ScalFin flags the difference in the Sync Conflicts view (/conflicts) so the owner can compare both versions and choose the right record without losing a sale.",
  },
  {
    id: "faq-5",
    q: "How does billing work across multiple apps?",
    a: "Every app starts with a 7-day free trial, with no card needed. Each business or personal finance app has its own subscription, so you only pay for the apps you use. Standard is ₵120/year (₵10/month) and Enterprise is ₵360/year (₵30/month), billed yearly via Paystack in Ghana cedis. Renewal can be Manual (default) or Auto-renew.",
  },
  {
    id: "faq-6",
    q: "How is my data backed up if I change phones?",
    a: "You can export a complete JSON backup of your categories, products, customers, orders, settings, and stock movements from More (/more) at any time. Standard and Enterprise plans also maintain cloud backups so you can sign in and restore your data on a new device.",
  },
  {
    id: "faq-7",
    q: "Can one account hold more than one business?",
    a: "Yes. One ScalFin account can hold multiple businesses and apps. When you create an app, choose its type: retail, pharmacy, restaurant, salon, or personal finance. Switch between them from one account. Every app has its own subscription and isolated data, so records from one business never mix with another.",
  },
  {
    id: "faq-8",
    q: "Is personal finance available on desktop?",
    a: "Personal finance is mobile only. On your phone, you can track funds, record expenses, set budgets, and follow savings goals. The Windows download is for the point-of-sale and business app. Sign in on mobile to use your personal finance app.",
  },
];

export type ComparisonRow = {
  feature: string;
  standard: string | boolean;
  enterprise: string | boolean;
};

export const PLAN_COMPARISON: ComparisonRow[] = [
  {
    feature: "Offline register, receipts, inventory & reports",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Cash, MTN MoMo, Card & split payments",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Camera barcode scanner & WebP product photos",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Bluetooth ESC/POS thermal & digital receipts",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Stock ledger, audit reasons & low-stock alerts",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Customer profiles & credit balance tracking",
    standard: true,
    enterprise: true,
  },
  {
    feature: "Backup & device restore",
    standard: "Automatic cloud backup",
    enterprise: "Real-time cloud backup",
  },
  {
    feature: "Staff accounts & role permissions",
    standard: "Single owner",
    enterprise: "Owner, Supervisor & Cashier",
  },
  {
    feature: "Multi-device sync & conflict resolution",
    standard: false,
    enterprise: true,
  },
  {
    feature: "Remote owner sale & low-stock notifications",
    standard: "On-device",
    enterprise: "Synced across owner devices",
  },
  {
    feature: "Counter & desktop access",
    standard: "1 active device",
    enterprise: "Unlimited counters & desktop",
  },
  {
    feature: "Multiple apps on one account, with isolated data",
    standard: "Billed per app",
    enterprise: "Billed per app",
  },
  {
    feature: "Personal finance app (mobile only)",
    standard: "Separate subscription",
    enterprise: "Separate subscription",
  },
];
