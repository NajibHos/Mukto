"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// define the links for the bottom navigation
const links = [
  { href: "/", label: "Home" },
  { href: "/history", label: "History" },
  { href: "/settings", label: "Settings" },
];

export default function BottomNav() {
  const location = usePathname();

  return (
    <nav
      className="fixed left-1/2 z-50 -translate-x-1/2 rounded-full bg-mauve-950/50 p-1.5 shadow-lg shadow-mauve-900/40 border border-muave-800"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center gap-1">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${
              location === href
                ? "bg-mauve-500 dark:bg-mauve-800 font-semibold text-green-600"
                : "text-mauve-200 dark:text-mauve-400 dark:hover:text-mauve-200"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}