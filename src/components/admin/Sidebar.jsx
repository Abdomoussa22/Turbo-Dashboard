"use client";

import Link from "next/link";
import {useParams, usePathname} from "next/navigation";

export default function Sidebar() {
  const params = useParams();
  const pathname = usePathname();
  const locale = params?.locale || "ar";

  const items = [
    {href: `/${locale}/admin/cars`, label: "Cars"},
    // هنضيف: bookings / calendar / users بعدين خطوة خطوة
  ];

  return (
    <aside className="w-64 min-h-screen border-r border-black/10 dark:border-white/10 bg-white dark:bg-turbo-black p-4">
      <div className="font-black text-xl mb-6">
        TURBO<span className="text-turbo-yellow">.</span>
        <div className="text-xs font-medium text-black/60 dark:text-white/60 mt-1">
          Admin Dashboard
        </div>
      </div>

      <nav className="space-y-2">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={[
                "block rounded-xl px-3 py-2 border transition",
                active
                  ? "border-turbo-yellow bg-turbo-yellow/10"
                  : "border-transparent hover:border-black/10 dark:hover:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
              ].join(" ")}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}