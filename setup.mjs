// setup.mjs
import fs from 'fs';
import path from 'path';
import {execSync} from 'child_process';

const root = process.cwd();

const locales = ['ar', 'en'];

function p(...parts) {
  return path.join(root, ...parts);
}

function exists(relPath) {
  return fs.existsSync(p(relPath));
}

function ensureDir(relDir) {
  fs.mkdirSync(p(relDir), {recursive: true});
}

function write(relPath, content) {
  ensureDir(path.dirname(relPath));
  fs.writeFileSync(p(relPath), content, 'utf8');
  console.log('WRITE', relPath);
}

function remove(relPath) {
  if (exists(relPath)) {
    fs.rmSync(p(relPath), {force: true});
    console.log('REMOVE', relPath);
  }
}

function removeMany(relPaths) {
  relPaths.forEach(remove);
}

function tryReadJson(relPath) {
  try {
    if (!exists(relPath)) return null;
    const raw = fs.readFileSync(p(relPath), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(relPath, obj) {
  write(relPath, JSON.stringify(obj, null, 2) + '\n');
}

function upsertPathsConfig() {
  const tsConfigPath = 'tsconfig.json';
  const jsConfigPath = 'jsconfig.json';

  if (exists(tsConfigPath)) {
    const cfg = tryReadJson(tsConfigPath);
    if (!cfg) {
      console.log('SKIP patch tsconfig.json (invalid JSON)');
      return;
    }
    cfg.compilerOptions ??= {};
    cfg.compilerOptions.baseUrl ??= '.';
    cfg.compilerOptions.paths ??= {};
    cfg.compilerOptions.paths['@/*'] = ['src/*'];
    writeJson(tsConfigPath, cfg);
    return;
  }

  // JS project
  const cfg = tryReadJson(jsConfigPath) ?? {};
  cfg.compilerOptions ??= {};
  cfg.compilerOptions.baseUrl ??= '.';
  cfg.compilerOptions.paths ??= {};
  cfg.compilerOptions.paths['@/*'] = ['src/*'];
  writeJson(jsConfigPath, cfg);
}

function writeNextConfig() {
  const candidates = ['next.config.mjs', 'next.config.js', 'next.config.ts'];
  const target = candidates.find(exists) ?? 'next.config.mjs';

  if (target.endsWith('.js')) {
    write(
      target,
`const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withNextIntl(nextConfig);
`
    );
  } else {
    write(
      target,
`import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');

/** @type {import('next').NextConfig} */
const nextConfig = {};

export default withNextIntl(nextConfig);
`
    );
  }

  // لو كان عندك أكتر من next.config* ممكن يعمل لخبطة
  // هنسيبهم زي ما هم لكن بننصح يكون واحد فقط.
}

function writeTailwindConfig() {
  const hasTS = exists('tailwind.config.ts');
  const target = hasTS ? 'tailwind.config.ts' : 'tailwind.config.js';

  if (hasTS) {
    write(
      target,
`import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
    './src/i18n/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        turbo: {
          black: '#0f0f0f',
          yellow: '#fbbf24',
          red: '#dc2626'
        }
      }
    }
  },
  plugins: []
} satisfies Config;
`
    );
  } else {
    write(
      target,
`/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
    './src/i18n/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        turbo: {
          black: '#0f0f0f',
          yellow: '#fbbf24',
          red: '#dc2626'
        }
      }
    }
  },
  plugins: []
};
`
    );
  }
}

function main() {
  console.log('\n== Turbo setup starting ==\n');

  // 1) Install deps
  console.log('Installing packages: next-intl next-themes lucide-react ...');
  execSync('npm i next-intl next-themes lucide-react', {stdio: 'inherit'});

  // 2) Ensure alias @/*
  upsertPathsConfig();

  // 3) next-intl plugin config
  writeNextConfig();

  // 4) Tailwind config
  writeTailwindConfig();

  // 5) globals.css
  write(
    'src/app/globals.css',
`@tailwind base;
@tailwind components;
@tailwind utilities;

html, body {
  height: 100%;
}
`
  );

  // 6) Remove default app/page + app/layout لو موجودين (علشان نخلي [locale] هو الجذر)
  removeMany([
    'src/app/page.js',
    'src/app/page.jsx',
    'src/app/page.ts',
    'src/app/page.tsx',
    'src/app/layout.js',
    'src/app/layout.jsx',
    'src/app/layout.ts',
    'src/app/layout.tsx'
  ]);

  // 7) i18n request config
  write(
    'src/i18n/request.js',
`import {getRequestConfig} from 'next-intl/server';

export const locales = ${JSON.stringify(locales)};

export default getRequestConfig(async ({requestLocale}) => {
  let locale = await requestLocale;

  if (!locale || !locales.includes(locale)) {
    locale = 'ar';
  }

  return {
    locale,
    messages: (await import(\`../messages/\${locale}.json\`)).default
  };
});
`
  );

  // 8) middleware
  write(
    'src/middleware.js',
`import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ${JSON.stringify(locales)},
  defaultLocale: 'ar',
  localePrefix: 'always'
});

export const config = {
  matcher: ['/', '/(ar|en)/:path*']
};
`
  );

  // 9) messages
  write(
    'src/messages/ar.json',
`{
  "Home": {
    "title": "استأجر الفخامة",
    "subtitle": "انطلق بلا حدود"
  }
}
`
  );

  write(
    'src/messages/en.json',
`{
  "Home": {
    "title": "Rent Luxury",
    "subtitle": "Go without limits"
  }
}
`
  );

  // 10) Providers (theme)
  write(
    'src/components/Providers.jsx',
`'use client';

import {ThemeProvider} from 'next-themes';

export default function Providers({children}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
`
  );

  // 11) ThemeToggle
  write(
    'src/components/ThemeToggle.jsx',
`'use client';

import {useTheme} from 'next-themes';
import {useEffect, useState} from 'react';
import {Moon, Sun} from 'lucide-react';

export default function ThemeToggle() {
  const {theme, setTheme, resolvedTheme} = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const current = theme === 'system' ? resolvedTheme : theme;
  const isDark = current === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="inline-flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/10
                 bg-black/5 dark:bg-white/5 px-3 py-2 hover:bg-black/10 dark:hover:bg-white/10 transition"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
      <span className="text-sm">Theme</span>
    </button>
  );
}
`
  );

  // 12) LanguageSwitcher
  write(
    'src/components/LanguageSwitcher.jsx',
`'use client';

import {useLocale} from 'next-intl';
import {usePathname, useRouter} from 'next/navigation';
import {Languages} from 'lucide-react';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale = locale === 'ar' ? 'en' : 'ar';

  function switchLocale() {
    const newPath = pathname.replace(/^\\/(ar|en)(?=\\/|$)/, \`/\${nextLocale}\`);
    router.replace(newPath);
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      className="inline-flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/10
                 bg-black/5 dark:bg-white/5 px-3 py-2 hover:bg-black/10 dark:hover:bg-white/10 transition"
      aria-label="Switch language"
    >
      <Languages size={18} />
      <span className="text-sm font-medium">
        {locale === 'ar' ? 'EN' : 'AR'}
      </span>
    </button>
  );
}
`
  );

  // 13) Header
  write(
    'src/components/Header.jsx',
`import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  return (
    <header className="p-4 border-b border-black/10 dark:border-white/10">
      <div className="mx-auto max-w-5xl flex items-center justify-between">
        <div className="font-black tracking-tight">
          TURBO<span className="text-turbo-yellow">.</span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
`
  );

  // 14) app/[locale] routes
  write(
    'src/app/[locale]/layout.jsx',
`import '../globals.css';

import Providers from '../../components/Providers';
import Header from '../../components/Header';

import {NextIntlClientProvider} from 'next-intl';
import {getMessages, setRequestLocale} from 'next-intl/server';

export function generateStaticParams() {
  return [{locale: 'ar'}, {locale: 'en'}];
}

export const metadata = {
  title: 'TURBO',
  description: 'Turbo App'
};

export default async function LocaleLayout({children, params}) {
  const {locale} = params;

  // مهم لـ next-intl مع App Router
  setRequestLocale(locale);

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className="min-h-screen bg-white text-black dark:bg-turbo-black dark:text-white transition-colors">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <Header />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
`
  );

  write(
    'src/app/[locale]/page.jsx',
`import {useTranslations} from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <main className="p-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-black/10 dark:border-white/10 p-8">
        <h1 className="text-4xl font-bold mb-2">
          {t('title')} <span className="text-turbo-yellow">TURBO.</span>
        </h1>
        <p className="text-lg text-black/70 dark:text-white/70">
          {t('subtitle')}
        </p>
      </div>
    </main>
  );
}
`
  );

  write(
    'src/app/[locale]/not-found.jsx',
`export default function NotFound() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold">404 - Not Found</h2>
    </div>
  );
}
`
  );

  // 15) Clear .next (لو موجود) علشان أي كاش قديم
  if (exists('.next')) {
    fs.rmSync(p('.next'), {recursive: true, force: true});
    console.log('REMOVE .next');
  }

  console.log('\n== Done ==\n');
  console.log('Run: npm run dev');
  console.log('Open: http://localhost:3000  (will redirect to /ar)');
}

main();