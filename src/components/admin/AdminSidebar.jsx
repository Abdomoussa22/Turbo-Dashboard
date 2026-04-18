"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";

export default function AdminSidebar({
  isDrawer = false,
  onClose,
  onNavigate,
}) {
  const params = useParams();
  const pathname = usePathname();
  const locale = params?.locale || "ar";

  const t = useTranslations("AdminSidebar");

  const items = [
    { key: "cars", href: `/${locale}/admin/cars` },
    { key: "bookings", href: `/${locale}/admin/bookings` },
    { key: "calendar", href: `/${locale}/admin/calendar` },
    { key: "users", href: `/${locale}/admin/users` },
    { key: "settings", href: `/${locale}/admin/settings` },
  ];

  return (
    <aside className="w-72 min-h-screen admin-sidebar p-4">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <div className="text-xl font-black tracking-tight">
            TURBO<span className="text-turbo-yellow">.</span>
          </div>
          <div className="text-sm text-secondary">{t("title")}</div>
        </div>

        {/* Close button يظهر فقط في Drawer */}
        {isDrawer && (
          <button
            type="button"
            onClick={() => onClose?.()}
            className="ui-btn ui-btn-outline ui-btn-sm lg:hidden"
            aria-label={t("closeAria")}
            title={t("closeAria")}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="space-y-2">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.key}
              href={it.href}
              onClick={() => onNavigate?.()}
              className={[
                "block rounded-xl px-3 py-2 border transition",
                active
                  ? "border-turbo-yellow bg-turbo-yellow/15"
                  : "border-transparent hover:border-border hover:bg-main/40",
              ].join(" ")}
            >
              <span className="font-semibold">{t(`nav.${it.key}`)}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
