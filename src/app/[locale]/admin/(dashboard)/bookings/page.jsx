"use client";

import {useEffect, useMemo, useState} from "react";
import {useTranslations, useLocale} from "next-intl";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import {db} from "@/lib/firebase.client";

import {formatDateTime, calculateExtraCharges} from "@/lib/utils";
import BookingStatusPill from "@/components/admin/bookings/BookingStatusPill";
import CheckOutModal from "@/components/admin/bookings/CheckOutModal";
import CheckInModal from "@/components/admin/bookings/CheckInModal";
import {syncCarStatusFromBookings} from "@/lib/carStatus";

const STATUSES = ["confirmed", "active", "completed", "cancelled"];

export default function AdminBookingsPage() {
  const t = useTranslations("AdminBookingsPage");
  const locale = useLocale();

  const [bookings, setBookings] = useState([]);
  const [settings, setSettings] = useState(null);

  const [qText, setQText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  // settings/global
  useEffect(() => {
    (async () => {
      const snap = await getDoc(doc(db, "settings", "global"));
      if (snap.exists()) setSettings(snap.data());
    })();
  }, []);

  // bookings realtime
  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setBookings(snap.docs.map((d) => ({id: d.id, ...d.data()})));
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const hay = `${b.userName || ""} ${b.userPhone || ""} ${b.carName || ""}`.toLowerCase();
      const okText = !qText || hay.includes(qText.toLowerCase());
      const okStatus = statusFilter === "all" ? true : b.status === statusFilter;
      return okText && okStatus;
    });
  }, [bookings, qText, statusFilter]);

  function openCheckout(b) {
    setSelected(b);
    setCheckoutOpen(true);
  }

  function openCheckin(b) {
    setSelected(b);
    setCheckinOpen(true);
  }

  // ✅ Cancel: يلغى الحجز ثم يعمل sync لحالة السيارة
  async function cancelBooking(b) {
    const ok = window.confirm(t("actions.cancelConfirm"));
    if (!ok) return;

    await updateDoc(doc(db, "bookings", b.id), {
      status: "cancelled",
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    if (b.carId) {
      await syncCarStatusFromBookings(b.carId);
    }
  }

  // ✅ Check-out: يفعل الحجز ثم يعمل sync لحالة السيارة (هتبقى rented تلقائيًا)
  async function confirmCheckout(odometerStart) {
    const b = selected;
    setCheckoutOpen(false);
    if (!b) return;

    await updateDoc(doc(db, "bookings", b.id), {
      status: "active",
      odometerStart,
      updatedAt: serverTimestamp()
    });

    if (b.carId) {
      await syncCarStatusFromBookings(b.carId);
    }
  }

  // ✅ Check-in: يكمل الحجز + يحسب الزيادات ثم sync لحالة السيارة (available/reserved)
  async function confirmCheckin(odometerEnd) {
    const b = selected;
    setCheckinOpen(false);
    if (!b) return;

    const returnAtActual = new Date();

    const computed = calculateExtraCharges({
      ...b,
      odometerEnd,
      returnAtActual
    });

    await updateDoc(doc(db, "bookings", b.id), {
      status: "completed",
      returnAtActual,
      odometerEnd,
      ...computed,
      updatedAt: serverTimestamp()
    });

    if (b.carId) {
      await syncCarStatusFromBookings(b.carId);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header + Filters */}
      <div className="ui-card p-5 bg-surface">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black">{t("title")}</h1>
            <p className="text-sm text-secondary">{t("subtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              className="ui-input w-full sm:w-72"
              placeholder={t("searchPlaceholder")}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
            />

            <select
              className="ui-input w-full sm:w-56"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">{t("filters.allStatuses")}</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`filters.${s}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="ui-card p-6 bg-surface text-secondary">{t("noBookings")}</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div key={b.id} className="ui-card p-5 bg-surface">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-black text-lg">
                      {b.userName || "-"}{" "}
                      <span className="text-secondary font-medium">({b.userPhone || "-"})</span>
                    </div>
                    <BookingStatusPill status={b.status} />
                  </div>

                  <div className="text-sm text-secondary mt-1">
                    {t("labels.car")}:{" "}
                    <span className="text-primary font-semibold">{b.carName || b.carId || "-"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-sm">
                    <div className="text-secondary">
                      {t("labels.pickup")}:{" "}
                      <span className="text-primary font-semibold">{formatDateTime(b.pickupAt, locale)}</span>
                    </div>

                    <div className="text-secondary">
                      {t("labels.returnPlanned")}:{" "}
                      <span className="text-primary font-semibold">{formatDateTime(b.returnAtPlanned, locale)}</span>
                    </div>

                    <div className="text-secondary">
                      {t("labels.returnActual")}:{" "}
                      <span className="text-primary font-semibold">{formatDateTime(b.returnAtActual, locale)}</span>
                    </div>

                    <div className="text-secondary">
                      {t("labels.odometer")}:{" "}
                      <span className="text-primary font-semibold">
                        {(b.odometerStart ?? "-")} → {(b.odometerEnd ?? "-")}
                      </span>
                    </div>
                  </div>

                  {b.status === "completed" && (
                    <div className="mt-3 text-sm text-secondary">
                      Extra:{" "}
                      <span className="text-primary font-black">
                        {(b.totalExtraCharge ?? 0).toFixed(2)} SAR
                      </span>
                      {"  "}—{"  "}
                      kmUsed: <span className="text-primary font-semibold">{b.kmUsed ?? 0}</span>
                      {"  "}—{"  "}
                      extraHours: <span className="text-primary font-semibold">{b.extraHours ?? 0}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap md:justify-end">
                  {b.status === "confirmed" && (
                    <>
                      <button className="ui-btn ui-btn-primary ui-btn-sm" onClick={() => openCheckout(b)}>
                        {t("actions.checkout")}
                      </button>
                      <button className="ui-btn ui-btn-danger ui-btn-sm" onClick={() => cancelBooking(b)}>
                        {t("actions.cancel")}
                      </button>
                    </>
                  )}

                  {b.status === "active" && (
                    <button className="ui-btn ui-btn-primary ui-btn-sm" onClick={() => openCheckin(b)}>
                      {t("actions.checkin")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CheckOutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        booking={selected}
        onConfirm={confirmCheckout}
      />

      <CheckInModal
        open={checkinOpen}
        onClose={() => setCheckinOpen(false)}
        booking={selected}
        onConfirm={confirmCheckin}
      />
    </div>
  );
}