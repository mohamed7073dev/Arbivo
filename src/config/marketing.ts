import {
  Bell,
  Bookmark,
  Boxes,
  Calculator,
  Camera,
  Cpu,
  Gamepad2,
  Hammer,
  Headphones,
  Laptop,
  LineChart,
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

export const FAQ = [
  {
    q: "What does Arbivo do today?",
    a: "Arbivo currently offers a manual profit calculator for resellers: you enter the purchase price, your expected resale price and your costs, and Arbivo calculates fees, net profit, ROI, margin, break-even price and the maximum purchase price for your target profit. You can save analyses to your account. Gaming consoles are the first supported category.",
  },
  {
    q: "Does Arbivo show live marketplace listings?",
    a: "Not yet. The Deal Finder is in development. Arbivo will only use marketplace data from sources whose access permissions and commercial usage rights have been reviewed. Anything shown as a sample listing today is clearly labeled demonstration data.",
  },
  {
    q: "Where do resale prices come from?",
    a: "Right now, you enter the estimated resale price yourself, so results are only as accurate as your estimate. Automated estimates from licensed sold-price data are planned for a future release.",
  },
  {
    q: "What is the difference between ROI and profit margin?",
    a: "ROI compares your net profit to the money you invested upfront (purchase price plus upfront costs). Profit margin compares your net profit to the sale price. A $50 profit on a $200 investment that sells for $300 is a 25% ROI and a 16.67% margin.",
  },
  {
    q: "Can I use Arbivo for free?",
    a: "Yes. The Preview plan is free and includes the profit calculator, a gaming console preview and a limited number of saved analyses each month.",
  },
  {
    q: "Can I subscribe to a paid plan now?",
    a: "Not yet. Paid plans are listed so you can see what is planned, but payments are not enabled during the current development phase. No card is required to create an account.",
  },
  {
    q: "Is Arbivo financial advice?",
    a: "No. Arbivo provides estimates to support your own decisions. Resale prices, fees and demand change, and you are responsible for your buying and selling decisions.",
  },
];
