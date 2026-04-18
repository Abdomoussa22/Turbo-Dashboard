import {redirect} from "next/navigation";

export default function LocaleIndex({params}) {
  const {locale} = params;
  redirect(`/${locale}/admin/login`);
}