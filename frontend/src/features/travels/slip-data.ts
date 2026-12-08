import type { Customer, Driver, Duty, Vehicle } from "./model";
import { duration, expenseTotals } from "./model";

export const COMPANY_INFO = {
  name: "VAISHNAVI TRAVELS",
  addressLine1: "Chikhali Moi Road, Phalake Vasti, Shivtejnagar, Plot No. 352,",
  addressLine2: "Pune-410 501.",
  email: "vaishnavitravelsbmb@gmail.com",
  mobiles: ["9689115713", "9657102220"],
  terms: [
    "Meter reading shall be taken from office.",
    "Minimum running required is 300 Kms. per day.",
    "Toll & Parking shall be paid by user only.",
    "Service Tax as per Central excise rule.",
  ],
} as const;

export type AcOption = "AC/Non AC" | "AC" | "Non AC";

export type SlipFields = {
  companyName: string;
  companyAddress: string;
  bookedBy: string;
  from: string;
  to: string;
  vehicleNo: string;
  vehicleType: string;
  acOption: AcOption;
  driverName: string;
  extraHours: string;
  extraKm: string;
  nightHalt: string;
  tollParking: string;
  userName: string;
  nextDayInstructions: string;
};

export function formatTollParkingSummary(d: Duty): string {
  const e = expenseTotals(d);
  const parts: string[] = [];
  if (e.toll > 0) parts.push(`Toll Rs.${e.toll}`);
  if (e.parking > 0) parts.push(`Parking Rs.${e.parking}`);
  if (!parts.length) return "";
  const total = e.toll + e.parking;
  return parts.length > 1 ? `${parts.join(" + ")} = Rs.${total}` : parts[0]!;
}

export function defaultSlipFields(
  d: Duty,
  driver?: Driver,
  vehicle?: Vehicle,
  customer?: Customer,
): SlipFields {
  return {
    companyName: d.company,
    companyAddress: customer?.address ?? "",
    bookedBy: customer?.contact || d.passenger,
    from: d.pickup,
    to: d.destination,
    vehicleNo: vehicle?.registration ?? "",
    vehicleType: vehicle
      ? `${vehicle.name}${vehicle.category ? ` (${vehicle.category})` : ""}`
      : "",
    acOption: "AC/Non AC",
    driverName: driver
      ? `${driver.name}${driver.mobile ? ` (${driver.mobile})` : ""}`
      : "",
    extraHours: "",
    extraKm: "",
    nightHalt: "",
    tollParking: formatTollParkingSummary(d),
    userName: d.passenger
      ? `${d.passenger}${d.mobile ? ` (${d.mobile})` : ""}`
      : "",
    nextDayInstructions: d.instructions || "",
  };
}

export function formatSlipDate(value: string): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return value;
}

export function formatSlipTime(isoOrTime: string): string {
  if (!isoOrTime) return "";
  if (/^\d{1,2}:\d{2}(\s?[AP]M)?$/i.test(isoOrTime.trim())) return isoOrTime.trim();
  const date = new Date(isoOrTime);
  if (Number.isNaN(date.getTime())) return isoOrTime;
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatSlipHours(d: Duty, now = Date.now()): string {
  if (!d.startedAt) return "";
  return duration(d, now);
}
