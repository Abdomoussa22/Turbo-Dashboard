"use client";

import {useEffect, useMemo, useState} from "react";
import {useLocale, useTranslations} from "next-intl";
import {useRouter} from "next/navigation";
import {collection, onSnapshot} from "firebase/firestore";
import {db} from "@/lib/firebase.client";
import {toDateSafe} from "@/lib/utils";

const DAY_WIDTH = 220;   // px
const LABEL_WIDTH = 260; // px

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addDays(d, days) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function hoursDiff(a, b) {
  return (a.getTime() - b.getTime()) / (1000 * 60 * 60);
}

export default function AdminCalendarPage() {
  const t = useTranslations("AdminCalendarPage");
  const locale = useLocale();
  const router = useRouter();

  const [days, setDays] = useState(30);
  const [anchor, setAnchor] = useState(() => startOfDay(new Date()));

  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [err, setErr] = useState("");

  const rangeStart = useMemo(() => startOfDay(anchor), [anchor]);
  const rangeEnd = useMemo(() => addDays(rangeStart, days), [rangeStart, days]);

  // Cars realtime
  useEffect(() => {
    setErr("");
    return onSnapshot(
      collection(db, "cars"),
      (snap) => {
        const list = snap.docs.map((d) => ({id: d.id, ...d.data()}));
        list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        setCars(list);
      },
      (e) => setErr(e?.message || String(e))
    );
  }, []);

  // Bookings realtime (بدون أي query معقد)
  useEffect(() => {
    setErr("");
    return onSnapshot(
      collection(db, "bookings"),
      (snap) => {
        const list = snap.docs.map((d) => ({id: d.id, ...d.data()}));

        // فلترة overlap داخل JS
        const filtered = list.filter((b) => {
          if (!["confirmed", "active", "completed"].includes(b.status)) return false;

          const start = toDateSafe(b.pickupAt);
          const end = toDateSafe(b.returnAtActual) || toDateSafe(b.returnAtPlanned);
          if (!start || !end) return false;

          return start < rangeEnd && end > rangeStart; // overlap
        });

        setBookings(filtered);
      },
      (e) => setErr(e?.message || String(e))
    );
  }, [rangeStart, rangeEnd]);

  // build rows = cars + any missing carId from bookings
  const rows = useMemo(() => {
    const map = new Map();
    cars.forEach((c) => map.set(c.id, {id: c.id, name: c.name, brand: c.brand, model: c.model, year: c.year}));

    for (const b of bookings) {
      if (!b.carId) continue;
      if (!map.has(b.carId)) {
        map.set(b.carId, {
          id: b.carId,
          name: b.carName || b.carId,
          brand: "",
          model: "",
          year: ""
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [cars, bookings]);

  const bookingsByCar = useMemo(() => {
    const m = {};
    for (const b of bookings) {
      if (!b.carId) continue;
      if (!m[b.carId]) m[b.carId] = [];
      m[b.carId].push(b);
    }
    return m;
  }, [bookings]);

  function goPrev() { setAnchor((d) => addDays(d, -days)); }
  function goNext() { setAnchor((d) => addDays(d, days)); }
  function goToday() { setAnchor(startOfDay(new Date())); }

  function statusColor(status) {
    if (status === "active") return "#f59e0b";
    if (status === "completed") return "#16a34a";
    return "#2563eb"; // confirmed
  }

  return (
    <div className="space-y-5">
      <div className="ui-card p-5 bg-surface">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black">{t("title")}</h1>
            <p className="text-sm text-secondary">{t("subtitle")}</p>

            {/* Debug counts (مؤقت) */}
            <p className="text-xs text-secondary mt-2">
              cars: <b className="text-primary">{cars.length}</b> — bookings(in-range):{" "}
              <b className="text-primary">{bookings.length}</b>
            </p>
            {err && (
              <p className="text-xs mt-2" style={{color: "hsl(var(--brand-red))"}}>
                {err}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button className="ui-btn ui-btn-outline ui-btn-sm" type="button" onClick={goPrev}>
              {t("prev")}
            </button>
            <button className="ui-btn ui-btn-outline ui-btn-sm" type="button" onClick={goToday}>
              {t("today")}
            </button>
            <button className="ui-btn ui-btn-outline ui-btn-sm" type="button" onClick={goNext}>
              {t("next")}
            </button>

            <select className="ui-input w-40" value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={7}>{t("range.7")}</option>
              <option value={14}>{t("range.14")}</option>
              <option value={30}>{t("range.30")}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="ui-card p-0 bg-surface calendar-wrap">
        <div className="calendar-grid" style={{["--day-width"]: `${DAY_WIDTH}px`}}>
          {rows.length === 0 ? (
            <div className="p-6 text-secondary">{t("noCars")}</div>
          ) : (
            rows.map((car) => {
              const trackWidth = days * DAY_WIDTH;
              const carBookings = bookingsByCar[car.id] || [];

              return (
                <div
                  key={car.id}
                  className="calendar-row"
                  style={{gridTemplateColumns: `${LABEL_WIDTH}px ${trackWidth}px`}}
                >
                  <div className="calendar-label">
                    <div className="font-black truncate">{car.name || "-"}</div>
                    <div className="text-xs text-secondary truncate">
                      {[car.brand, car.model, car.year].filter(Boolean).join(" • ")}
                    </div>
                  </div>

                  <div className="calendar-track" style={{width: trackWidth}}>
                    {carBookings.map((b) => {
                      const start = toDateSafe(b.pickupAt);
                      const end = toDateSafe(b.returnAtActual) || toDateSafe(b.returnAtPlanned);
                      if (!start || !end) return null;

                      const startClamped = start < rangeStart ? rangeStart : start;
                      const endClamped = end > rangeEnd ? rangeEnd : end;

                      const startHours = hoursDiff(startClamped, rangeStart);
                      const endHours = hoursDiff(endClamped, rangeStart);

                      const totalHours = days * 24;
                      const leftPx = (startHours / totalHours) * trackWidth;
                      const widthPx = Math.max(16, ((endHours - startHours) / totalHours) * trackWidth);

                      return (
                        <div
                          key={b.id}
                          className="calendar-event"
                          style={{
                            backgroundColor: statusColor(b.status),
                            insetInlineStart: `${clamp(leftPx, 0, trackWidth - 16)}px`,
                            width: `${clamp(widthPx, 16, trackWidth)}px`
                          }}
                          onClick={() => router.push(`/${locale}/admin/bookings`)}
                          title={`${b.carName || ""} - ${b.userName || ""}`}
                        >
                          <div className="calendar-event-title">{b.userName || "-"}</div>
                          <div className="calendar-event-sub">
                            {b.status} • {b.userPhone || "-"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}