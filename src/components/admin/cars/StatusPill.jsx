"use client";

import {useTranslations} from "next-intl";

export default function StatusPill({status}) {
  const t = useTranslations("StatusPill");

  const styleMap = {
    available: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30",
    rented: "bg-turbo-red/10 text-turbo-red border-turbo-red/30",
    reserved: "bg-turbo-yellow/20 text-black/70 dark:text-turbo-yellow border-turbo-yellow/40",
    maintenance: "bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30"
  };

  const cls = styleMap[status] || "bg-black/5 text-secondary border-border";

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs border ${cls}`}>
      {t(status || "available")}
    </span>
  );
}