"use client";

import {useEffect, useState} from "react";
import {useRouter, useParams} from "next/navigation";
import {onAuthStateChanged, signOut} from "firebase/auth";
import {doc, getDoc} from "firebase/firestore";
import {auth, db} from "@/lib/firebase.client";

export default function AdminGate({children}) {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale || "ar";

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace(`/${locale}/admin/login`);
        return;
      }

      // تحقق أنه Admin: لازم يكون في admins/{uid}
      const adminRef = doc(db, "admins", user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists() || adminSnap.data()?.active !== true) {
        await signOut(auth);
        router.replace(`/${locale}/admin/login`);
        return;
      }

      setLoading(false);
    });

    return () => unsub();
  }, [router, locale]);

  if (loading) {
    return (
      <div className="p-6 text-sm text-black/60 dark:text-white/60">
        Checking admin access...
      </div>
    );
  }

  return children;
}