import {collection, doc, getDoc, getDocs, query, updateDoc, where, orderBy, limit, serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase.client";
import {toDateSafe} from "@/lib/utils";

// يحسب الحالة الصح للسيارة بناءً على الحجوزات الحالية والقادمة
export async function syncCarStatusFromBookings(carId) {
  if (!carId) return;

  const carRef = doc(db, "cars", carId);
  const carSnap = await getDoc(carRef);
  if (!carSnap.exists()) return;

  // لو صيانة: لا نغيرها أبدًا (قرار يدوي من الأدمن)
  const current = carSnap.data()?.status;
  if (current === "maintenance") return;

  // 1) لو فيه حجز active → السيارة rented
  const activeQ = query(
    collection(db, "bookings"),
    where("carId", "==", carId),
    where("status", "==", "active"),
    limit(1)
  );
  const activeSnap = await getDocs(activeQ);
  if (!activeSnap.empty) {
    await updateDoc(carRef, {status: "rented", updatedAt: serverTimestamp()});
    return;
  }

  // 2) لو فيه حجز confirmed قادم (pickupAt > now) → السيارة reserved
  // لتجنب مشاكل indexes، هنجيب أقرب confirmed ونفلتر بالـ JS
  const confirmedQ = query(
    collection(db, "bookings"),
    where("carId", "==", carId),
    where("status", "==", "confirmed"),
    orderBy("pickupAt", "asc"),
    limit(20)
  );
  const confirmedSnap = await getDocs(confirmedQ);

  const now = new Date();
  const hasFutureConfirmed = confirmedSnap.docs.some((d) => {
    const pickupAt = toDateSafe(d.data()?.pickupAt);
    return pickupAt && pickupAt.getTime() > now.getTime();
  });

  await updateDoc(carRef, {
    status: hasFutureConfirmed ? "reserved" : "available",
    updatedAt: serverTimestamp()
  });
}