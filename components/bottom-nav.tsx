"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {

  const location = usePathname();

  return (
    <div className="h-auto w-auto px-5 py-3 bg-mauve-900 absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full shadow-sm shadow-mauve-900/50"
    >
      <div className="h-auto w-full flex justify-center items-center gap-8">
        <Link
          href="/"
          className={`${location === "/" ? "px-4 py-2 bg-mauve-800 text-green-600 rounded-full font-semibold" : "text-mauve-400"} text-sm`}
        >
          Home
        </Link>
        <Link
          href="/history"
          className={`${location === "/history" ? "px-4 py-2 bg-mauve-800 text-green-600 rounded-full font-semibold" : "text-mauve-400"} text-sm`}
        >
          History
        </Link>
        <Link
          href="/settings"
          className={`${location === "/settings" ? "px-4 py-2 bg-mauve-800 text-green-600 rounded-full font-semibold" : "text-mauve-400"} text-sm`}
        >
          Settings
        </Link>
      </div>
    </div>
  )
}