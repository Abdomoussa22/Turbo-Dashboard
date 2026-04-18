"use client";

import {useState} from "react";
import {
  doc,
  setDoc,
  serverTimestamp,
  collection,
  getDocs
} from "firebase/firestore";
import {db} from "@/lib/firebase.client";

export default function SeedDataPage() {
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState([]);

  const addLog = (msg) => setLog((prev) => [...prev, msg]);

  async function runSeed() {
    setLoading(true);
    setLog([]);

    try {
      // =========================
      // 1) SETTINGS (merge)
      // =========================
      addLog("⏳ Updating settings (settings/global)...");
      await setDoc(
        doc(db, "settings", "global"),
        {
          currency: "SAR",

          // KM policies
          dailyKmIncluded: 300,
          monthlyKmIncluded: 9000,
          monthlyMinDays: 30,

          // Late return / extra hours
          graceMinutes: 30,
          extraHourMultiplier: 1.0,

          // cancellation
          cancellationFreeBeforePickup: true,
          afterPickupPolicy: "support_only",

          updatedAt: serverTimestamp()
        },
        {merge: true}
      );
      addLog("✅ settings/global updated.");

      // =========================
      // 2) BRANCHES
      // =========================
      addLog("⏳ Upserting branches...");
      await setDoc(
        doc(db, "branches", "khobar_main"),
        {
          name: "فرع الخبر الرئيسي",
          city: "الخبر",
          active: true,
          isMain: true,
          updatedAt: serverTimestamp()
        },
        {merge: true}
      );
      addLog("✅ branches upserted.");

      // =========================
      // 3) ZONES
      // =========================
      addLog("⏳ Upserting zones...");
      const zones = [
        {id: "khobar", name: "الخبر", pickupFee: 150, returnFee: 150},
        {id: "dammam", name: "الدمام", pickupFee: 150, returnFee: 150},
        {id: "riyadh", name: "الرياض", pickupFee: 500, returnFee: 500}
      ];

      for (const z of zones) {
        await setDoc(
          doc(db, "zones", z.id),
          {
            name: z.name,
            active: true,
            pickupFee: z.pickupFee,
            returnFee: z.returnFee,
            updatedAt: serverTimestamp()
          },
          {merge: true}
        );
      }
      addLog("✅ zones upserted.");

      // =========================
      // 4) CAR CATEGORIES
      // =========================
      addLog("⏳ Upserting carCategories...");
      const categories = [
        {id: "economy", name: "اقتصادية", extraKmRate: 1},
        {id: "premium", name: "فارهة", extraKmRate: 2},
        {id: "luxury", name: "سوبر فارهة", extraKmRate: 3}
      ];

      for (const c of categories) {
        await setDoc(
          doc(db, "carCategories", c.id),
          {
            name: c.name,
            extraKmRate: c.extraKmRate,
            updatedAt: serverTimestamp()
          },
          {merge: true}
        );
      }
      addLog("✅ carCategories upserted.");

      // =========================
      // 5) CARS + CARS PRIVATE (plateNumber)
      // =========================
      addLog("⏳ Upserting cars + carsPrivate (plate numbers) ...");

      const seedCars = [
        {
          id: "seed_bmw_520",
          car: {
            name: "BMW 520",
            brand: "BMW",
            model: "520",
            year: 2024,
            categoryId: "luxury",
            homeBranchId: "khobar_main",
            status: "reserved", // علشان نوضح فكرة الحجز القادم
            pricePerDay: 900,
            pricePerMonth: 18000,
            imageUrl: "",
            specs: {seats: 5, transmission: "automatic", color: "أسود"},
            updatedAt: serverTimestamp()
          },
          private: {plateNumber: "5588"}
        },
        {
          id: "seed_accent",
          car: {
            name: "Hyundai Accent",
            brand: "Hyundai",
            model: "Accent",
            year: 2023,
            categoryId: "economy",
            homeBranchId: "khobar_main",
            status: "rented", // علشان نوضح فكرة المؤجر
            pricePerDay: 150,
            pricePerMonth: 3500,
            imageUrl: "",
            specs: {seats: 5, transmission: "manual", color: "أبيض"},
            updatedAt: serverTimestamp()
          },
          private: {plateNumber: "25436622"}
        }
      ];

      for (const item of seedCars) {
        await setDoc(
          doc(db, "cars", item.id),
          {
            ...item.car,
            seed: true,
            seedVersion: 2
          },
          {merge: true}
        );

        await setDoc(
          doc(db, "carsPrivate", item.id),
          {
            plateNumber: item.private.plateNumber,
            seed: true,
            seedVersion: 2,
            updatedAt: serverTimestamp()
          },
          {merge: true}
        );
      }

      addLog("✅ cars + carsPrivate upserted.");

      // =========================
      // 6) BOOKINGS (seed)
      // =========================
      addLog("⏳ Creating seed bookings...");

      // نجيب extraKmRate من الفئات للتأكد إنها صحيحة
      const catsSnap = await getDocs(collection(db, "carCategories"));
      const kmRateMap = {};
      catsSnap.docs.forEach((d) => (kmRateMap[d.id] = d.data()?.extraKmRate ?? 2));

      const now = new Date();

      // booking 1: confirmed (قادم)
      await setDoc(
        doc(db, "bookings", "seed_booking_1"),
        {
          status: "confirmed",
          userId: "test_user_1",
          userName: "أحمد محمد",
          userPhone: "+966500000001",

          carId: "seed_bmw_520",
          carName: "BMW 520",

          pickupAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // بكرة
          returnAtPlanned: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // بعد 3 أيام
          returnAtActual: null,

          odometerStart: null,
          odometerEnd: null,

          pricingSnapshot: {
            pricePerDay: 900,
            dailyKmIncluded: 300,
            monthlyKmIncluded: 9000,
            monthlyMinDays: 30,
            graceMinutes: 30,
            extraHourMultiplier: 1.0,
            extraKmRate: kmRateMap["luxury"] ?? 3
          },

          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          seed: true,
          seedVersion: 2
        },
        {merge: true}
      );

      // booking 2: active (حالي - تم التسليم)
      await setDoc(
        doc(db, "bookings", "seed_booking_2"),
        {
          status: "active",
          userId: "test_user_2",
          userName: "سارة خالد",
          userPhone: "+966500000002",

          carId: "seed_accent",
          carName: "Hyundai Accent",

          pickupAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // قبل يومين
          returnAtPlanned: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // بكرة
          returnAtActual: null,

          odometerStart: 45000,
          odometerEnd: null,

          pricingSnapshot: {
            pricePerDay: 150,
            dailyKmIncluded: 300,
            monthlyKmIncluded: 9000,
            monthlyMinDays: 30,
            graceMinutes: 30,
            extraHourMultiplier: 1.0,
            extraKmRate: kmRateMap["economy"] ?? 1
          },

          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          seed: true,
          seedVersion: 2
        },
        {merge: true}
      );

      addLog("✅ seed bookings created/updated.");
      addLog("🎉 Seed completed successfully.");
    } catch (error) {
      console.error(error);
      addLog(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 sm:p-8 max-w-xl mx-auto ui-card bg-surface mt-10">
      <h1 className="text-2xl font-black mb-2">Seed Emulator Data</h1>
      <p className="text-sm text-secondary mb-6">
        سيقوم بإنشاء/تحديث: settings, branches, zones, categories, cars + carsPrivate, bookings.
        (بدون تكرار عند إعادة التشغيل)
      </p>

      <button
        onClick={runSeed}
        disabled={loading}
        className="ui-btn ui-btn-primary w-full"
        type="button"
      >
        {loading ? "جارٍ التنفيذ..." : "تشغيل Seed"}
      </button>

      <div className="mt-6 bg-main border border-border rounded-xl p-4 h-64 overflow-y-auto text-sm">
        {log.length === 0 ? (
          <span className="text-secondary">في انتظار بدء العملية...</span>
        ) : (
          log.map((line, idx) => (
            <div key={idx} className="mb-1">
              {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}