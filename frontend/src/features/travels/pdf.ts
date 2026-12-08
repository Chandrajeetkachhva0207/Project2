import type { Customer, Driver, Duty, Vehicle } from "./model";
import { distance } from "./model";
import {
  COMPANY_INFO,
  defaultSlipFields,
  formatSlipDate,
  formatSlipHours,
  formatSlipTime,
  type SlipFields,
} from "./slip-data";

async function loadLogoDataUrl(): Promise<string | null> {
  if (typeof window === "undefined" || typeof fetch === "undefined") return null;
  try {
    const res = await fetch("/vaishnavi-logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function dutyPdf(
  d: Duty,
  driver: Driver | undefined,
  vehicle: Vehicle | undefined,
  fieldsArg?: SlipFields,
  customer?: Customer,
) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const fields = fieldsArg ?? defaultSlipFields(d, driver, vehicle, customer);
  const logoDataUrl = await loadLogoDataUrl();

  const left = 18;
  const right = 192;
  const ink: [number, number, number] = [17, 17, 17];
  pdf.setDrawColor(...ink);
  pdf.setTextColor(...ink);

  const fitText = (value: string, maxW: number) => {
    const clean = String(value || "").replace(/→/g, "->").replace(/—/g, "-");
    const lines = pdf.splitTextToSize(clean, maxW) as string[];
    return lines[0] ?? "";
  };

  let textStartX = left;
  if (logoDataUrl) {
    try {
      pdf.addImage(logoDataUrl, "PNG", left, 14, 24, 19.8);
      textStartX = left + 27;
    } catch {
      textStartX = left;
    }
  }

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(17.5);
  pdf.text(COMPANY_INFO.name, textStartX, 21);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8.2);
  pdf.text(COMPANY_INFO.addressLine1, textStartX, 26.2);
  pdf.text(
    `${COMPANY_INFO.addressLine2}   Email : ${COMPANY_INFO.email}`,
    textStartX,
    30.4,
  );

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.8);
  pdf.text(`Mob. : ${COMPANY_INFO.mobiles[0]}`, right, 19, { align: "right" });
  pdf.text(COMPANY_INFO.mobiles[1], right, 23.5, { align: "right" });

  pdf.setLineWidth(0.5);
  pdf.line(left, 35.5, right, 35.5);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text("DUTY SLIP", left, 43);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10.5);
  pdf.text("Date :", 136, 43);
  pdf.setFont("helvetica", "normal");
  pdf.text(formatSlipDate(d.reportingDate), 149, 43);
  pdf.setFontSize(8.5);
  pdf.text(`(${d.id})`, right, 43, { align: "right" });

  pdf.setLineWidth(0.45);
  pdf.line(left, 46.5, right, 46.5);

  pdf.setLineWidth(0.32);
  let y = 58;
  const step = 11.4;

  const drawSingleLine = (label: string, value: string, lineY: number) => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.text(label, left, lineY);
    const labelW = pdf.getTextWidth(label);
    const lineStart = left + labelW + 2.5;
    pdf.line(lineStart, lineY + 1.2, right, lineY + 1.2);
    if (value) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.text(fitText(value, right - lineStart - 2), lineStart + 1.5, lineY);
    }
  };

  drawSingleLine("Company Name :", fields.companyName, y);
  y += step;
  pdf.line(left, y + 1.2, right, y + 1.2);
  if (fields.companyAddress) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9.5);
    pdf.text(fitText(fields.companyAddress, right - left - 2), left + 1.5, y);
  }

  y += step;
  drawSingleLine("Booked by :", fields.bookedBy, y);
  y += step;
  drawSingleLine("From :", fields.from, y);
  y += step;
  drawSingleLine("To :", fields.to, y);

  y += step;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  pdf.text("Vehicle No.:", left, y);
  const vStart = left + pdf.getTextWidth("Vehicle No.:") + 2;
  const vEnd = 96;
  pdf.line(vStart, y + 1.2, vEnd, y + 1.2);
  if (fields.vehicleNo) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.8);
    pdf.text(fitText(fields.vehicleNo, vEnd - vStart - 2), vStart + 1.5, y);
  }

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  pdf.text("Type :", 99, y);
  const tStart = 99 + pdf.getTextWidth("Type :") + 2;
  const acText = fields.acOption || "AC/Non AC";
  const acW = pdf.getTextWidth(acText);
  const tEnd = right - acW - 3;
  pdf.line(tStart, y + 1.2, tEnd, y + 1.2);
  if (fields.vehicleType) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.5);
    pdf.text(fitText(fields.vehicleType, tEnd - tStart - 2), tStart + 1.5, y);
  }
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(acText, right, y, { align: "right" });

  y += step;
  drawSingleLine("Driver's Name :", fields.driverName, y);

  y += step;
  const drawQuadRow = (items: [string, string][], rowY: number) => {
    const colStarts = [left, 62.5, 107, 151.5];
    const colEnds = [60, 104.5, 149, right];

    items.forEach(([label, val], i) => {
      const cx = colStarts[i]!;
      const endX = colEnds[i]!;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9.5);
      pdf.text(label, cx, rowY);
      const lStart = cx + pdf.getTextWidth(label) + 1.5;
      pdf.line(lStart, rowY + 1.2, endX, rowY + 1.2);
      if (val) {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9.2);
        pdf.text(fitText(val, endX - lStart - 1), lStart + 1, rowY);
      }
    });
  };

  drawQuadRow(
    [
      ["Start Time :", formatSlipTime(d.startedAt || d.reportingTime)],
      ["Close Time :", formatSlipTime(d.endedAt)],
      ["Total Hrs :", formatSlipHours(d)],
      ["Extra hours :", fields.extraHours],
    ],
    y,
  );

  y += step;
  const totalKm = distance(d);
  drawQuadRow(
    [
      ["Start Km :", d.startKm !== null ? String(d.startKm) : ""],
      ["Close Km :", d.endKm !== null ? String(d.endKm) : ""],
      ["Total Kms :", totalKm !== null ? `${totalKm} km` : ""],
      ["Extra km :", fields.extraKm],
    ],
    y,
  );

  y += step;
  drawSingleLine("Night halt / Night house :", fields.nightHalt, y);

  y += step + 1.5;
  drawSingleLine("Toll & Parking:", fields.tollParking, y);

  y += step;
  drawSingleLine("User's Name :", fields.userName, y);

  y += step + 4;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  pdf.text("User's Signature :", left, y);
  const sigStart = left + pdf.getTextWidth("User's Signature :") + 2.5;
  pdf.line(sigStart, y + 1.2, right, y + 1.2);
  if (d.signature) {
    try {
      pdf.addImage(d.signature, "PNG", sigStart + 6, y - 14, 54, 14.5);
    } catch {
      // Ignore invalid image data URLs
    }
  }

  y += step;
  drawSingleLine("Instructions for Next Day :", fields.nextDayInstructions, y);

  y += 10;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  const forText = "For ";
  const compText = COMPANY_INFO.name;
  pdf.setFont("helvetica", "bold");
  const compW = pdf.getTextWidth(compText);
  pdf.setFont("helvetica", "normal");
  const forW = pdf.getTextWidth(forText);
  const forStartX = right - 10 - compW - forW;
  pdf.text(forText, forStartX, y);
  pdf.setFont("helvetica", "bold");
  pdf.text(compText, forStartX + forW, y);

  y += 16;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10.5);
  pdf.text("Proprietor", right - 38, y);

  y += 2;
  pdf.setLineWidth(0.45);
  pdf.line(left, y, right, y);

  y += 6.5;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9.5);
  COMPANY_INFO.terms.forEach((term) => {
    pdf.text(`•  ${term}`, left + 1, y);
    y += 5.2;
  });

  return pdf;
}
