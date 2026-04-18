"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { startTransition } from "react";

export default function LanguageSwitcher() {
  const t = useTranslations("LanguageSwitcher");

  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale = locale === "ar" ? "en" : "ar";

  // /ar/admin/cars -> /admin/cars
  const withoutLocale = pathname.replace(/^\/(ar|en)(?=\/|$)/, "");
  const newPath = `/${nextLocale}${withoutLocale || ""}`;

  const nextLocaleLabel = t(`languages.${nextLocale}`);

  function switchLocale() {
    // SPA navigation
    startTransition(() => {
      router.replace(newPath);
      router.refresh();
    });

    // Fallback (لو لأي سبب الـ router اتلغبط)
    // ملاحظة: دي مش هتشتغل إلا لو حصلت مشكلة فعلًا، مش بتأثر على الطبيعي
    setTimeout(() => {
      if (window.location.pathname !== newPath) {
        // fallback hard navigation
        window.location.href = newPath;
      }
    }, 300);
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      className="inline-flex items-center gap-2 rounded-xl border border-border
                 bg-surface px-3 py-2 hover:bg-main/40 transition"
      aria-label={t("aria")}
      title={t("title", { lang: nextLocaleLabel })}
    >
      <Languages size={18} />
      <span className="hidden sm:inline text-sm font-semibold text-primary">
        {nextLocaleLabel}
      </span>
    </button>
  );
}
