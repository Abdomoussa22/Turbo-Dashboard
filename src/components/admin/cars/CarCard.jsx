"use client";

import { useTranslations } from "next-intl";
import StatusPill from "@/components/admin/cars/StatusPill";
import { Trash2 } from "lucide-react";

export default function CarCard({
  car,
  categoryName,
  plateNumber,
  onEdit,
  onStatusChange,
  onDelete,
}) {
  const t = useTranslations("CarCard");

  const specs = car.specs || {};
  const seats = specs.seats ?? "-";
  const transmission = specs.transmission ?? "";
  const color = specs.color ?? "";

  return (
    <div className="ui-card p-5 bg-surface flex flex-col gap-4">
      {/* image */}
      <div className="car-thumb">
        {car.imageUrl ? (
          <img src={car.imageUrl} alt={car.name || "car"} loading="lazy" />
        ) : (
          <div className="w-full h-full grid place-items-center text-sm ui-text-secondary">
            {t("noImage")}
          </div>
        )}
      </div>

      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-black text-lg truncate">{car.name || "-"}</div>
          <div className="text-xs text-secondary truncate">
            {car.brand || "-"} • {car.model || "-"} • {car.year || "-"}
          </div>

          {/* plate (admin-only) */}
          <div className="text-xs text-secondary mt-1">
            {t("plate")}:{" "}
            <span className="text-primary font-semibold">
              {plateNumber || t("plateMissing")}
            </span>
          </div>
        </div>

        <StatusPill status={car.status} />
      </div>

      {/* info */}
      <div className="text-sm text-secondary">
        {t("category")}:{" "}
        <span className="text-primary font-semibold">
          {categoryName || car.categoryId || "-"}
        </span>
      </div>

      <div className="text-sm text-secondary">
        {t("day")}:{" "}
        <span className="text-primary font-semibold">
          {car.pricePerDay ?? "-"} SAR
        </span>
        {"  "}—{"  "}
        {t("month")}:{" "}
        <span className="text-primary font-semibold">
          {car.pricePerMonth ?? "-"} SAR
        </span>
      </div>

      {/* specs chips */}
      <div className="flex flex-wrap gap-2">
        <span className="ui-chip">{t("seats", { count: seats })}</span>
        <span className="ui-chip">
          {t("transmission")}:{" "}
          {transmission ? t(`transmissionOptions.${transmission}`) : "-"}
        </span>
        {!!color && (
          <span className="ui-chip">
            {t("color")}: {color}
          </span>
        )}
      </div>

      {/* actions */}
      {/* edit and delete buttons, and status change select */}
      <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-border">
        {/* slect for status change  */}
        <select
          className="ui-input h-9 py-1 px-2 text-sm"
          value={car.status || "available"}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="available">{t("statuses.available")}</option>
          <option value="reserved">{t("statuses.reserved")}</option>
          <option value="rented">{t("statuses.rented")}</option>
          <option value="maintenance">{t("statuses.maintenance")}</option>
        </select>
        {/* edit button */}
        <button
          className="ui-btn ui-btn-primary ui-btn-sm"
          type="button"
          onClick={onEdit}
        >
          {t("edit")}
        </button>
        {/* Delete button */}
        <button
          className="ui-btn ui-btn-danger ui-btn-sm"
          type="button"
          onClick={onDelete}
          aria-label={t("delete")}
          title={t("delete")}
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">{t("delete")}</span>
        </button>
      </div>
    </div>
  );
}
