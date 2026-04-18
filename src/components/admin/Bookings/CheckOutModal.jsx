"use client";

import {useMemo, useState} from "react";
import {useTranslations} from "next-intl";

export default function CheckOutModal({open, onClose, booking, onConfirm}) {
  const t = useTranslations("AdminBookingsPage");
  const c = useTranslations("Common");

  const [odometerStart, setOdometerStart] = useState("");

  const canSubmit = useMemo(() => {
    const n = Number(odometerStart);
    return Number.isFinite(n) && n > 0;
  }, [odometerStart]);

  if (!open) return null;

  return (
    <div className="ui-overlay" onClick={onClose}>
      <div className="ui-modal" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xl font-black">{t("checkout.title")}</div>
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
            <label className="ui-label">{t("checkout.odometerStart")}</label>
            <input
              className="ui-input"
              type="number"
              value={odometerStart}
              onChange={(e) => setOdometerStart(e.target.value)}
              placeholder="45000"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button className="ui-btn ui-btn-outline" type="button" onClick={onClose}>
              {c("cancel")}
            </button>
            <button
              className="ui-btn ui-btn-primary"
              type="button"
              disabled={!canSubmit}
              onClick={() => onConfirm(Number(odometerStart))}
            >
              {t("checkout.confirm")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}