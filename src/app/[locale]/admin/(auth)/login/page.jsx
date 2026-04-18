"use client";

import {useState} from "react";
import {useRouter, useParams} from "next/navigation";
import {useTranslations} from "next-intl";
import {signInWithEmailAndPassword} from "firebase/auth";
import {auth} from "@/lib/firebase.client";

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale || "ar";

  const t = useTranslations("AdminLoginPage");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace(`/${locale}/admin/cars`);
    } catch (err) {
      setError(t("loginFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center p-6 bg-main">
      <form onSubmit={onSubmit} className="w-full max-w-md ui-card p-6 bg-surface">
        <h1 className="text-2xl font-black mb-4">
          {t("title")} <span className="text-turbo-yellow">TURBO</span>
        </h1>

        <label className="block text-sm mb-1">{t("email")}</label>
        <input name="email" type="email" required className="ui-input mb-3" />

        <label className="block text-sm mb-1">{t("password")}</label>
        <input name="password" type="password" required className="ui-input mb-4" />

        {error && <div className="text-sm text-turbo-red mb-3">{error}</div>}

        <button disabled={loading} className="ui-btn ui-btn-primary w-full" type="submit">
          {loading ? "..." : t("signIn")}
        </button>
      </form>
    </main>
  );
}