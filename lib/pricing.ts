import type { Room } from "@/types";

// Nightly base rates for the property. Tweak freely.
export const NIGHTLY_RATES: Record<Room["type"], number> = {
  Single: 79,
  Double: 99,
  Queen: 119,
  King: 139,
  Suite: 189,
};

export const TAX_RATE = 0.11; // 11% lodging tax — adjust for your locality
export const RESORT_FEE_PER_NIGHT = 5;
export const PET_FEE_PER_NIGHT = 15;
export const EXTRA_GUEST_FEE_PER_NIGHT = 10; // beyond 2 guests

export interface PriceBreakdown {
  nights: number;
  nightlyRate: number;
  roomSubtotal: number;
  resortFees: number;
  petFees: number;
  extraGuestFees: number;
  preTaxTotal: number;
  tax: number;
  total: number;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const ms = b.getTime() - a.getTime();
  if (Number.isNaN(ms) || ms <= 0) return 0;
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function calcPrice(opts: {
  roomType: Room["type"];
  checkIn: string;
  checkOut: string;
  guests: number;
  pets: boolean;
  nightlyRateOverride?: number;
}): PriceBreakdown {
  const nights = nightsBetween(opts.checkIn, opts.checkOut);
  const nightlyRate =
    opts.nightlyRateOverride ?? NIGHTLY_RATES[opts.roomType] ?? 0;
  const roomSubtotal = nights * nightlyRate;
  const resortFees = nights * RESORT_FEE_PER_NIGHT;
  const petFees = opts.pets ? nights * PET_FEE_PER_NIGHT : 0;
  const extraGuests = Math.max(0, opts.guests - 2);
  const extraGuestFees = extraGuests * nights * EXTRA_GUEST_FEE_PER_NIGHT;
  const preTaxTotal = roomSubtotal + resortFees + petFees + extraGuestFees;
  const tax = preTaxTotal * TAX_RATE;
  const total = preTaxTotal + tax;
  return {
    nights,
    nightlyRate,
    roomSubtotal,
    resortFees,
    petFees,
    extraGuestFees,
    preTaxTotal,
    tax,
    total,
  };
}

export function formatUSD(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}
