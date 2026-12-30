import {
  CalendarDays,
  Layers,
  LayoutDashboard,
  Receipt,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Trades", href: "/trades", icon: Receipt, matchPrefix: true },
  { title: "Calendar", href: "/calendar", icon: CalendarDays },
  { title: "Setups", href: "/setups", icon: Layers },
  { title: "Accounts", href: "/accounts", icon: Wallet },
  { title: "AI Review", href: "/review", icon: Sparkles },
];

export const SECONDARY_ITEMS: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
];
