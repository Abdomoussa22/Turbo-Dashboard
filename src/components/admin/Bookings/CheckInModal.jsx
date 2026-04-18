"use client";

import {useMemo, useState} from "react";
import {useTranslations} from "next-intl";
import {calculateExtraCharges} from "@/lib/utils";

export default function CheckInModal({open, onClose, booking, onConfirm}) {
  const t = useTranslations("AdminBookingsPage");
  const c = useTranslations("Common");

  const [odometerEnd, setOdometerEnd] = useState("");

  const canSubmit = useMemo(() => {
    const n = Number(odometerEnd);
    return Number.isFinite(n) && n > 0;
  }, [odometerEnd]);

  const preview = useMemo(() => {
    if (!booking) return null;
    const b = {
      ...booking,
      returnAtActual: new Date(), // preview now
      odometerEnd: Number(odometerEnd || 0)
    };
    return calculateExtraCharges(b);
  }, [booking, odometerEnd]);

  if (!open) return null;

  return (
    <div className="ui-overlay" onClick={onClose}>
      <div className="ui-modal" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xl font-black">{t("checkin.title")}</div>
            <div className="text-sm text-secondary">
              {booking?.userName} — {booking?.carName}
            </div>
          </div>
          <button className="ui-btn ui-btn-outline ui-btn-sm" type="button" onClick={onClose}>
            {c("close")}
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="ui-label">{t("checkin.odometerEnd")}</label>
            <input
              className="ui-input"
              type="number"
              value={odometerEnd}
              onChange={(e) => setOdometerEnd(e.target.value)}
              placeholder="46000"
            />
          </div>

          {preview && (
            <div className="ui-card p-4 bg-main border border-border">
              <div className="text-sm text-secondary">
                kmUsed: <span className="text-primary font-semibold">{preview.kmUsed}</span> — kmIncluded:{" "}
                <span className="text-primary font-semibold">{preview.kmIncluded}</span> — extraKm:{" "}
                <span className="text-primary font-semibold">{preview.extraKm}</span>
              </div>
              <div className="text-sm text-secondary mt-1">
                lateMinutes: <span className="text-primary font-semibold">{preview.lateMinutes}</span> — extraHours:{" "}
                <span className="text-primary font-semibold">{preview.extraHours}</span>
              </div>
              <div className="text-sm text-secondary mt-2">
                totalExtraCharge:{" "}
                <span className="text-primary font-black">{preview.totalExtraCharge.toFixed(2)} SAR</span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button className="ui-btn ui-btn-outline" type="button" onClick={onClose}>
              {c("cancel")}
            </button>
            <button
              className="ui-btn ui-btn-primary"
              type="button"
              disabled={!canSubmit}
              onClick={() => onConfirm(Number(odometerEnd))}
            >
              {t("checkin.confirm")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}