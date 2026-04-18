'use client';

import {useLocale} from 'next-intl';
import {useEffect} from 'react';

export default function HtmlLangDirSync() {
  const locale = useLocale();

  useEffect(() => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';

    document.documentElement.setAttribute('lang', locale);
    document.documentElement.setAttribute('dir', dir);
  }, [locale]);

  return null;
}