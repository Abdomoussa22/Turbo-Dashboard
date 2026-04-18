export function toDateSafe(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  if (typeof v?.toDate === 'function') return v.toDate();
  return null;
}

export function formatDateTime(value, locale = 'ar') {
  const date = toDateSafe(value);
  if (!date) return '-';

  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
}

export function diffMinutes(a, b) {
  const da = toDateSafe(a);
  const db = toDateSafe(b);
  if (!da || !db) return 0;
  return Math.floor((da.getTime() - db.getTime()) / (1000 * 60));
}

/**
 * V1 charges calculation:
 * - km included:
 *   - monthly: 9000 * ceil(days/30) when days >= monthlyMinDays
 *   - daily: dailyKmIncluded * days
 * - extra hours:
 *   - graceMinutes then ceil to next hour
 *   - hourly rate = (pricePerDay / 24) * extraHourMultiplier
 */
export function calculateExtraCharges(booking) {
  const snap = booking?.pricingSnapshot || {};

  const pickupAt = toDateSafe(booking.pickupAt);
  const planned = toDateSafe(booking.returnAtPlanned);
  const actual = toDateSafe(booking.returnAtActual);

  const odStart = Number(booking.odometerStart);
  const odEnd = Number(booking.odometerEnd);

  const pricePerDay = Number(snap.pricePerDay || 0);
  const extraKmRate = Number(snap.extraKmRate || 0);

  const dailyKmIncluded = Number(snap.dailyKmIncluded || 300);
  const monthlyKmIncluded = Number(snap.monthlyKmIncluded || 9000);
  const monthlyMinDays = Number(snap.monthlyMinDays || 30);

  const graceMinutes = Number(snap.graceMinutes || 30);
  const extraHourMultiplier = Number(snap.extraHourMultiplier || 1.0);

  // ---- KM
  const kmUsed = Number.isFinite(odStart) && Number.isFinite(odEnd) ? Math.max(0, odEnd - odStart) : 0;

  // days (rounded up)
  let days = 0;
  if (pickupAt && planned) {
    days = Math.ceil((planned.getTime() - pickupAt.getTime()) / (1000 * 60 * 60 * 24));
    days = Math.max(1, days);
  }

  let kmIncluded = 0;
  if (days >= monthlyMinDays) {
    const months = Math.ceil(days / 30);
    kmIncluded = months * monthlyKmIncluded;
  } else {
    kmIncluded = days * dailyKmIncluded;
  }

  const extraKm = Math.max(0, kmUsed - kmIncluded);
  const extraKmCharge = extraKm * extraKmRate;

  // ---- Extra hours
  let lateMinutes = 0;
  let extraHours = 0;
  let extraHoursCharge = 0;

  if (planned && actual) {
    lateMinutes = Math.max(0, Math.floor((actual.getTime() - planned.getTime()) / (1000 * 60)));

    if (lateMinutes > graceMinutes) {
      extraHours = Math.ceil((lateMinutes - graceMinutes) / 60);
      const baseHourRate = pricePerDay / 24;
      extraHoursCharge = extraHours * baseHourRate * extraHourMultiplier;
    }
  }

  const totalExtraCharge = extraKmCharge + extraHoursCharge;

  return {
    days,
    kmUsed,
    kmIncluded,
    extraKm,
    extraKmCharge,
    lateMinutes,
    extraHours,
    extraHoursCharge,
    totalExtraCharge
  };
}