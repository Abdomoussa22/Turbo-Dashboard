// "use client";

// import { useParams, usePathname, useRouter } from "next/navigation";
// import { useTranslations } from "next-intl";
// import { signOut } from "firebase/auth";
// import { auth } from "@/lib/firebase.client";
// import { Menu } from "lucide-react";

// import ThemeToggle from "@/components/ThemeToggle";
// import LanguageSwitcher from "@/components/LanguageSwitcher";

// export default function AdminTopbar({ onMenuClick }) {
//   const params = useParams();
//   const pathname = usePathname();
//   const router = useRouter();

//   const locale = params?.locale || "ar";
//   const t = useTranslations("AdminTopbar");
//   const c = useTranslations("Common");

//   const pageKey = (() => {
//     if (pathname.includes("/admin/cars")) return "cars";
//     if (pathname.includes("/admin/bookings")) return "bookings";
//     if (pathname.includes("/admin/calendar")) return "calendar";
//     if (pathname.includes("/admin/users")) return "users";
//     if (pathname.includes("/admin/settings")) return "settings";
//     return "dashboard";
//   })();

//   async function logout() {
//     await signOut(auth);
//     router.replace(`/${locale}/admin/login`);
//   }

//   return (
//     <header className="h-16 admin-topbar sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
//       {/* Left side (Menu + Title) */}
//       <div className="flex items-center gap-3 min-w-0">
//         <button
//           type="button"
//           onClick={() => onMenuClick?.()}
//           className="ui-btn ui-btn-outline ui-btn-sm lg:!hidden"
//           aria-label={t("menuAria")}
//           title={t("menuAria")}
//         >
//           <Menu size={18} />
//         </button>

//         <div className="min-w-0">
//           <div className="text-lg font-black truncate">
//             {t(`pages.${pageKey}`)}
//           </div>
//           <div className="text-xs text-secondary truncate">
//             {t("manageSystem")}
//           </div>
//         </div>
//       </div>

//       {/* Right side actions */}
//       <div className="flex items-center gap-2 sm:gap-3">
//         <ThemeToggle />
//         <LanguageSwitcher />
//         <button
//           className="ui-btn ui-btn-primary"
//           type="button"
//           onClick={logout}
//         >
//           {c("logout")}
//         </button>
//       </div>
//     </header>
//   );
// }

"use client";

import {useParams, usePathname, useRouter} from "next/navigation";
import {useTranslations} from "next-intl";
import {signOut} from "firebase/auth";
import {auth} from "@/lib/firebase.client";
import {Menu, LogOut} from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminTopbar({onMenuClick}) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const locale = params?.locale || "ar";
  const t = useTranslations("AdminTopbar");
  const c = useTranslations("Common");

  const pageKey = (() => {
    if (pathname.includes("/admin/cars")) return "cars";
    if (pathname.includes("/admin/bookings")) return "bookings";
    if (pathname.includes("/admin/calendar")) return "calendar";
    if (pathname.includes("/admin/users")) return "users";
    if (pathname.includes("/admin/settings")) return "settings";
    return "dashboard";
  })();

  async function logout() {
    await signOut(auth);
    router.replace(`/${locale}/admin/login`);
  }

  return (
    <header className="h-16 admin-topbar sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => onMenuClick?.()}
          className="ui-btn ui-btn-outline ui-btn-sm lg:!hidden"
          aria-label={t("pages.menuAria")}
          title={t("pages.menuAria")}
        >
          <Menu className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        </button>

        <div className="min-w-0">
          <div className="text-lg font-black truncate">{t(`pages.${pageKey}`)}</div>
          <div className="text-xs text-secondary truncate">{t("manageSystem")}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* على الموبايل نخليهم compact تلقائي */}
        <ThemeToggle />
        <LanguageSwitcher />

        <button
          className="ui-btn ui-btn-primary ui-btn-sm sm:ui-btn"
          type="button"
          onClick={logout}
          aria-label={c("logout")}
          title={c("logout")}
        >
          <LogOut className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          <span className="hidden sm:inline">{c("logout")}</span>
        </button>
      </div>
    </header>
  );
}