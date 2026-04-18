// import "../globals.css";

// import Providers from "../../components/Providers";
// import Header from "../../components/Header";
// import HtmlLangDirSync from "@/components/HtmlLangDirSync";

// import { NextIntlClientProvider } from "next-intl";
// import { getMessages, setRequestLocale } from "next-intl/server";
// import { Cairo } from "next/font/google";

// const cairo = Cairo({
//   subsets: ["arabic", "latin"],
//   weight: ["400", "500", "600", "700", "800", "900"],
//   variable: "--font-cairo",
// });

// export function generateStaticParams() {
//   return [{ locale: "ar" }, { locale: "en" }];
// }

// export const metadata = {
//   title: "TURBO-DASHBOARD",
//   description: "Turbo Admin Dashboard",
// };

// export default async function LocaleLayout({ children, params }) {
//   const { locale } = await params;

//   // مهم لـ next-intl مع App Router
//   setRequestLocale(locale);

//   const messages = await getMessages();
//   const dir = locale === "ar" ? "rtl" : "ltr";

//   return (
//     <html
//       lang={locale}
//       dir={dir}
//       className={cairo.variable}
//       suppressHydrationWarning
//     >
//       <body className="min-h-screen bg-white text-black dark:bg-turbo-black dark:text-white transition-colors">
//         <NextIntlClientProvider locale={locale} messages={messages}>
//           <Providers>
//             <HtmlLangDirSync />
//             <Header />
//             {children}
//           </Providers>
//         </NextIntlClientProvider>
//       </body>
//     </html>
//   );
// }


import "../globals.css";

import Providers from "@/components/Providers";
import HtmlLangDirSync from "@/components/HtmlLangDirSync";

import {NextIntlClientProvider} from "next-intl";
import {getMessages, setRequestLocale} from "next-intl/server";
import {Cairo} from "next/font/google";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo"
});

export function generateStaticParams() {
  return [{locale: "ar"}, {locale: "en"}];
}

export const metadata = {
  title: "TURBO-DASHBOARD",
  description: "Turbo Admin Dashboard"
};

export default async function LocaleLayout({children, params}) {
  const {locale} = await Promise.resolve(params);

  setRequestLocale(locale);
  const messages = await getMessages();

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={cairo.variable}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-main text-primary font-sans transition-colors"
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <HtmlLangDirSync />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}