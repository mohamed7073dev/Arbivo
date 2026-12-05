import {
  Bell,
  Bookmark,
  Boxes,
  Calculator,
  Camera,
  Cpu,
  Gamepad2,
  Gem,
  Hammer,
  Headphones,
  Laptop,
  LineChart,
  Radar,
  Refrigerator,
  ScanSearch,
  Search,
  Smartphone,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export type Availability = "available" | "planned";

export const FEATURE_CARDS: {
  icon: LucideIcon;
  title: string;
  description: string;
  status: Availability;
}[] = [
  {
    icon: Calculator,
    title: "Profit calculator",
    description:
      "Enter a purchase price and your expected resale price to see fees, net profit, ROI, margin, break-even price and the most you should pay.",
    status: "available",
  },
  {
    icon: Bookmark,
    title: "Saved analyses",
    description: "Keep a history of the deals you evaluated so you can compare them later.",
    status: "available",
  },
  {
    icon: Search,
    title: "Deal Finder",
    description:
      "Discover potentially undervalued listings from authorized marketplace sources, filtered by category, profit and ROI.",
    status: "planned",
  },
  {
    icon: LineChart,
    title: "Resale price estimates",
    description:
      "Estimated resale values based on historical sold-price data from licensed providers, with confidence levels.",
    status: "planned",
  },
  {
    icon: Bell,
    title: "Deal notifications",
    description: "Get alerted when a new listing matches your saved criteria.",
    status: "planned",
  },
  {
    icon: ScanSearch,
    title: "AI product identification",
    description: "Identify the exact model and edition of an item from its title or photo.",
    status: "planned",
  },
  {
    icon: Boxes,
    title: "Inventory & profit tracking",
    description: "Track what you bought, what you sold and what you actually earned.",
    status: "planned",
  },
  {
    icon: Sparkles,
    title: "Advanced analytics",
    description: "See which categories, sources and price ranges perform best for you.",
    status: "planned",
  },
];

export const CATEGORY_OVERVIEW: {
  icon: LucideIcon;
  name: string;
  plan: string;
  status: Availability;
}[] = [
  { icon: Gamepad2, name: "Gaming consoles", plan: "Preview & Starter", status: "available" },
  { icon: Trophy, name: "Video games & accessories", plan: "Starter", status: "planned" },
  { icon: Smartphone, name: "Smartphones & tablets", plan: "Pro", status: "planned" },
  { icon: Laptop, name: "Laptops & desktops", plan: "Pro", status: "planned" },
  { icon: Cpu, name: "GPUs, CPUs & components", plan: "Pro", status: "planned" },
  { icon: Headphones, name: "Audio equipment", plan: "Pro", status: "planned" },
  { icon: Hammer, name: "Power tools", plan: "Elite", status: "planned" },
  { icon: Camera, name: "Cameras & photography", plan: "Elite", status: "planned" },
  { icon: Sparkles, name: "Collectibles", plan: "Elite", status: "planned" },
  { icon: Refrigerator, name: "Home appliances", plan: "Elite", status: "planned" },
];

export const HOW_IT_WORKS = [
  {
    title: "Find a potential deal",
    description:
      "Spot an item you could buy — today on your own, and later through Arbivo's Deal Finder using authorized marketplace data.",
  },
  {
    title: "Identify the product",
    description:
      "Pick the exact product from the Arbivo catalog so your analysis is tied to the right model and condition.",
  },
  {
    title: "Estimate the resale value",
    description:
      "Enter what you expect it to sell for. Automated, data-backed estimates are planned for a later release.",
  },
  {
    title: "Calculate the real profit",
    description:
      "Arbivo subtracts marketplace fees, shipping, repairs and other costs to show net profit, ROI and the maximum you should pay.",
  },
  {
    title: "Decide and keep a record",
    description: "Save the analysis, compare opportunities and build a repeatable buying process.",
  },
];

/* ------------------------------------------------------------------ homepage */

/** The three primary capabilities, introduced right below the hero. */
export const CORE_FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
  status: Availability;
}[] = [
  {
    icon: Radar,
    title: "Deal Discovery",
    description: "Surface products listed below what they typically resell for.",
    status: "planned",
  },
  {
    icon: LineChart,
    title: "Price Intelligence",
    description: "See what an item is really worth, backed by sold-price history.",
    status: "planned",
  },
  {
    icon: Calculator,
    title: "Profit Analysis",
    description: "Know your net profit, ROI and maximum buy price before you pay.",
    status: "available",
  },
];

/** Shown in the demo's product picker. Names match the console catalog seed. */
export const DEMO_PRODUCTS = [
  "PlayStation 5 Slim",
  "PlayStation 5 Pro",
  "Xbox Series X",
  "Xbox Series S",
  "Nintendo Switch OLED",
  "Nintendo Switch 2",
  "Steam Deck",
] as const;

/** Category showcase. Tiers mirror plan_categories in the reference-data migration. */
export const CATEGORY_SHOWCASE: {
  icon: LucideIcon;
  name: string;
  description: string;
  tier: string;
  status: Availability;
}[] = [
  {
    icon: Gamepad2,
    name: "Gaming consoles",
    description: "PlayStation, Xbox, Nintendo Switch and Steam Deck — 17 console families.",
    tier: "Preview (limited) · Starter and up",
    status: "available",
  },
  {
    icon: Smartphone,
    name: "Smartphones",
    description: "Phones and tablets.",
    tier: "Pro",
    status: "planned",
  },
  {
    icon: Cpu,
    name: "Computer components",
    description: "Graphics cards, processors and more.",
    tier: "Pro",
    status: "planned",
  },
  {
    icon: Laptop,
    name: "Laptops",
    description: "Laptops and desktops.",
    tier: "Pro",
    status: "planned",
  },
  {
    icon: Hammer,
    name: "Power tools",
    description: "Drills, saws and tool kits.",
    tier: "Elite",
    status: "planned",
  },
  {
    icon: Camera,
    name: "Cameras",
    description: "Bodies, lenses and gear.",
    tier: "Elite",
    status: "planned",
  },
  {
    icon: Gem,
    name: "Collectibles",
    description: "Cards, figures and more.",
    tier: "Elite",
    status: "planned",
  },
];

export const HOME_STEPS = [
  {
    title: "Discover",
    description:
      "Spot an item worth a closer look — on your own today, with Arbivo's deal discovery soon.",
  },
  {
    title: "Analyze",
    description: "Enter the price and costs. Arbivo shows your real profit, ROI and max buy price.",
  },
  {
    title: "Flip",
    description: "Buy with confidence, resell, and keep a record of every decision.",
  },
];

export const FAQ = [
  {
    q: "How does Arbivo work?",
    a: "You pick the product you're considering, enter what it costs to buy and what you expect to sell it for, and add your selling fees and other costs. Arbivo calculates your net profit, ROI, profit margin, break-even price and the most you should pay. You can save every analysis to your account.",
  },
  {
    q: "Which product categories are supported?",
    a: "Gaming consoles are supported today: 17 console families across PlayStation, Xbox, Nintendo Switch and Steam Deck. Smartphones, computer components, laptops, power tools, cameras, collectibles and more are planned, and are clearly marked as coming soon.",
  },
  {
    q: "How accurate are the resale prices?",
    a: "Today you enter the expected resale price yourself, so results are only as accurate as your estimate. The fee and profit maths is exact. Automated estimates from licensed sold-price data are planned; when they arrive they will show a confidence level, because no estimate is perfect.",
  },
  {
    q: "Does Arbivo show live marketplace listings?",
    a: "Not yet. Deal discovery is in development. Arbivo will only use marketplace data from sources whose access permissions and commercial usage rights have been reviewed. Example listings on this site are clearly labeled and are not real.",
  },
  {
    q: "Can I use Arbivo for free?",
    a: "Yes. The Preview plan is free, needs no card, and includes the profit calculator, a gaming console preview and 10 saved analyses per month.",
  },
  {
    q: "How do the subscription plans differ?",
    a: "Mainly by category access and monthly analysis limits. Starter covers gaming, Pro adds electronics, and Elite unlocks every current and future category. Paid plans are not on sale yet during development — no card is required to sign up.",
  },
  {
    q: "Are profits guaranteed?",
    a: "No. Arbivo provides estimates to support your own decisions. Prices, fees and demand change, items can arrive in worse condition than described, and you are responsible for your buying and selling decisions. Arbivo is not financial advice.",
  },
  {
    q: "What is the difference between ROI and profit margin?",
    a: "ROI compares your net profit to the money you invested upfront (purchase price plus upfront costs). Profit margin compares your net profit to the sale price. A $50 profit on a $200 investment that sells for $300 is a 25% ROI and a 16.67% margin.",
  },
];
