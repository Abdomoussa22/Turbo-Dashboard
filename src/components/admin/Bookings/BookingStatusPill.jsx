"use client";

import {useTranslations} from "next-intl";

export default function BookingStatusPill({status}) {
  const t = useTranslations("AdminBookingsPage");

  const cls =
    status === "confirmed" ? "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30" :
    status === "active" ? "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30" :
    status === "completed" ? "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30" :
    status === "cancelled" ? "bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30" :
    "bg-black/5 text-secondary border-border";

  const label =
    status === "confirmed" ? t("filters.confirmed") :
    status === "active" ? t("filters.active") :
    status === "completed" ? t("filters.completed") :
    status === "cancelled" ? t("filters.cancelled") :
    (status || "-");

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${cls}`}>
      {label}
    </span>
  );
}