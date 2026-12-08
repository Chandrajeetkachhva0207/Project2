import { describe, expect, it } from "vitest";
import type { Customer, Driver, Duty, Vehicle } from "./model";
import {
  COMPANY_INFO,
  defaultSlipFields,
  formatSlipDate,
  formatTollParkingSummary,
} from "./slip-data";

const baseDuty: Duty = {
  id: "VT-2026-0133",
  company: "Infosys Limited",
  passenger: "Priya Deshmukh",
  mobile: "9876600101",
  driverId: "d1",
  vehicleId: "v1",
  reportingDate: "2026-12-02",
  reportingTime: "09:30",
  startDate: "2026-12-02",
  endDate: "2026-12-02",
  pickup: "Pune Airport",
  destination: "Hinjewadi, Pune",
  route: "Airport -> Hinjewadi",
  instructions: "Report at Gate 2 at 8 AM",
  status: "completed",
  startKm: 41200,
  endKm: 41265,
  startedAt: "2026-12-02T09:30:00.000Z",
  endedAt: "2026-12-02T13:15:00.000Z",
  signature: "",
  signedAt: "",
  fuel: [],
  expenses: [
    { id: "e1", kind: "Toll", amount: 120, description: "Expressway", receipt: "" },
    { id: "e2", kind: "Parking", amount: 80, description: "Airport", receipt: "" },
  ],
};

const sampleDriver: Driver = {
  id: "d1",
  name: "Rajesh Kumar",
  mobile: "9876500101",
  email: "rajesh@example.com",
  license: "MH12",
  active: true,
};

const sampleVehicle: Vehicle = {
  id: "v1",
  name: "Toyota Innova Crysta",
  registration: "MH 12 AB 4582",
  category: "SUV",
  fuel: "Diesel",
  seats: 7,
  active: true,
};

const sampleCustomer: Customer = {
  id: "c1",
  name: "Infosys Limited",
  contact: "Ankit Mehta",
  mobile: "9876600102",
  email: "travel@example.com",
  address: "Hinjewadi Phase 2, Pune",
};

describe("slip-data helpers", () => {
  it("contains Vaishnavi Travels company header and terms", () => {
    expect(COMPANY_INFO.name).toBe("VAISHNAVI TRAVELS");
    expect(COMPANY_INFO.email).toBe("vaishnavitravelsbmb@gmail.com");
    expect(COMPANY_INFO.terms).toHaveLength(4);
  });

  it("formats Toll & Parking summary and populates default slip fields", () => {
    expect(formatTollParkingSummary(baseDuty)).toBe("Toll Rs.120 + Parking Rs.80 = Rs.200");

    const fields = defaultSlipFields(baseDuty, sampleDriver, sampleVehicle, sampleCustomer);
    expect(fields.companyName).toBe("Infosys Limited");
    expect(fields.companyAddress).toBe("Hinjewadi Phase 2, Pune");
    expect(fields.bookedBy).toBe("Ankit Mehta");
    expect(fields.from).toBe("Pune Airport");
    expect(fields.to).toBe("Hinjewadi, Pune");
    expect(fields.vehicleNo).toBe("MH 12 AB 4582");
    expect(fields.vehicleType).toBe("Toyota Innova Crysta (SUV)");
    expect(fields.driverName).toBe("Rajesh Kumar (9876500101)");
    expect(fields.extraHours).toBe("");
    expect(fields.extraKm).toBe("");
    expect(fields.nightHalt).toBe("");
    expect(fields.userName).toBe("Priya Deshmukh (9876600101)");
    expect(fields.nextDayInstructions).toBe("Report at Gate 2 at 8 AM");
  });

  it("formats ISO dates as DD/MM/YYYY", () => {
    expect(formatSlipDate("2026-12-02")).toBe("02/12/2026");
  });
});
