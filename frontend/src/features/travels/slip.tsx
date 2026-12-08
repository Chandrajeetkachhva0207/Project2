import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, Printer, Share2, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTravels } from "./store";
import { distance } from "./model";
import { Empty, PageHeading } from "./components";
import { dutyPdf } from "./pdf";
import {
  COMPANY_INFO,
  defaultSlipFields,
  formatSlipDate,
  formatSlipHours,
  formatSlipTime,
  type AcOption,
  type SlipFields,
} from "./slip-data";

const AC_OPTIONS: AcOption[] = ["AC/Non AC", "AC", "Non AC"];

export function DutySlip({ id }: { id: string }) {
  const { duties, drivers, vehicles, customers } = useTravels();
  const [busy, setBusy] = useState(false);

  const d = duties.find((row) => row.id === id);
  const driver = d ? drivers.find((x) => x.id === d.driverId) : undefined;
  const vehicle = d ? vehicles.find((x) => x.id === d.vehicleId) : undefined;
  const customer = d
    ? customers.find(
        (c) => c.name.trim().toLowerCase() === d.company.trim().toLowerCase(),
      )
    : undefined;

  const storageKey = `vaishnavi_slip_fields_${id}`;

  const [fields, setFields] = useState<SlipFields>(() =>
    d
      ? defaultSlipFields(d, driver, vehicle, customer)
      : {
          companyName: "",
          companyAddress: "",
          bookedBy: "",
          from: "",
          to: "",
          vehicleNo: "",
          vehicleType: "",
          acOption: "AC/Non AC",
          driverName: "",
          extraHours: "",
          extraKm: "",
          nightHalt: "",
          tollParking: "",
          userName: "",
          nextDayInstructions: "",
        },
  );

  useEffect(() => {
    if (!d) return;
    const defaults = defaultSlipFields(d, driver, vehicle, customer);
    if (typeof window === "undefined") {
      setFields(defaults);
      return;
    }
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        setFields({ ...defaults, ...(JSON.parse(saved) as Partial<SlipFields>) });
      } else {
        setFields(defaults);
      }
    } catch {
      setFields(defaults);
    }
  }, [d, driver, vehicle, customer, storageKey]);

  const updateField = <K extends keyof SlipFields>(key: K, value: SlipFields[K]) => {
    setFields((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  if (!d) {
    return (
      <>
        <PageHeading title="Duty slip unavailable" />
        <Empty description="Open a duty record to preview its slip." />
        <Button asChild>
          <Link to="/duties">Back to duties</Link>
        </Button>
      </>
    );
  }

  const totalKm = distance(d);
  const startingTime = formatSlipTime(d.startedAt || d.reportingTime);
  const closingTime = formatSlipTime(d.endedAt);
  const totalHrs = formatSlipHours(d);

  const cycleAcOption = () => {
    const idx = AC_OPTIONS.indexOf(fields.acOption);
    const next = AC_OPTIONS[(idx + 1) % AC_OPTIONS.length] ?? "AC/Non AC";
    updateField("acOption", next);
  };

  const resetFields = () => {
    const fresh = defaultSlipFields(d, driver, vehicle, customer);
    setFields(fresh);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
    toast.success("Slip fields reset from duty record.");
  };

  const download = async (share = false) => {
    setBusy(true);
    try {
      const pdf = await dutyPdf(d, driver, vehicle, fields, customer);
      if (share) {
        const file = new File([pdf.output("blob")], `${d.id}-slip.pdf`, {
          type: "application/pdf",
        });
        if (navigator.canShare?.({ files: [file] }))
          await navigator.share({ files: [file], title: `Vaishnavi Travels ${d.id}` });
        else {
          pdf.save(`${d.id}-slip.pdf`);
          toast.info("File sharing is not supported here. The PDF was downloaded instead.");
        }
      } else {
        pdf.save(`${d.id}-slip.pdf`);
        toast.success("Duty slip PDF downloaded.");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        toast.error("The PDF could not be generated. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="slip-actions">
        <PageHeading
          title="Duty Slip"
          description="Edit any field directly on the slip before printing or downloading."
        >
          <Button asChild variant="outline">
            <Link to="/duties/$dutyId" params={{ dutyId: d.id }}>
              <ArrowLeft />
              Back to duty
            </Link>
          </Button>
          <Button variant="outline" onClick={resetFields}>
            <RotateCcw />
            Reset
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            Print
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => void download(true)}>
            <Share2 />
            Share
          </Button>
          <Button disabled={busy} onClick={() => void download()}>
            <Download />
            {busy ? "Preparing PDF…" : "Download PDF"}
          </Button>
        </PageHeading>
      </div>

      <article className="duty-slip" aria-label="Vaishnavi Travels Duty Slip">
        <header className="slip-vt-header">
          <div className="slip-vt-brand">
            <img
              src="/vaishnavi-logo.png"
              alt="Vaishnavi Travels Logo"
              className="slip-vt-logo"
            />
            <div className="slip-vt-company">
              <h1>{COMPANY_INFO.name}</h1>
              <p>{COMPANY_INFO.addressLine1}</p>
              <p>
                {COMPANY_INFO.addressLine2} &nbsp;&nbsp;Email : {COMPANY_INFO.email}
              </p>
            </div>
          </div>

          <div className="slip-vt-mobiles">
            <span>Mob. : {COMPANY_INFO.mobiles[0]}</span>
            <span>{COMPANY_INFO.mobiles[1]}</span>
          </div>
        </header>

        <div className="slip-vt-titlebar">
          <h2>DUTY SLIP</h2>
          <div className="slip-vt-date">
            <span>
              <strong>Date :</strong> {formatSlipDate(d.reportingDate)}
            </span>
            <span className="slip-vt-code">({d.id})</span>
          </div>
        </div>

        <div className="slip-vt-form">
          <div className="slip-vt-line">
            <label htmlFor="slip-company">Company Name :</label>
            <input
              id="slip-company"
              type="text"
              className="slip-vt-input"
              value={fields.companyName}
              onChange={(e) => updateField("companyName", e.target.value)}
            />
          </div>

          <div className="slip-vt-line">
            <input
              type="text"
              aria-label="Company address or continuation"
              className="slip-vt-input"
              value={fields.companyAddress}
              onChange={(e) => updateField("companyAddress", e.target.value)}
            />
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-booked-by">Booked by :</label>
            <input
              id="slip-booked-by"
              type="text"
              className="slip-vt-input"
              value={fields.bookedBy}
              onChange={(e) => updateField("bookedBy", e.target.value)}
            />
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-from">From :</label>
            <input
              id="slip-from"
              type="text"
              className="slip-vt-input"
              value={fields.from}
              onChange={(e) => updateField("from", e.target.value)}
            />
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-to">To :</label>
            <input
              id="slip-to"
              type="text"
              className="slip-vt-input"
              value={fields.to}
              onChange={(e) => updateField("to", e.target.value)}
            />
          </div>

          <div className="slip-vt-triple slip-vt-vehicle-row">
            <div className="slip-vt-line">
              <label htmlFor="slip-vehicle-no">Vehicle No.:</label>
              <input
                id="slip-vehicle-no"
                type="text"
                className="slip-vt-input"
                value={fields.vehicleNo}
                onChange={(e) => updateField("vehicleNo", e.target.value)}
              />
            </div>

            <div className="slip-vt-line">
              <label htmlFor="slip-vehicle-type">Type :</label>
              <input
                id="slip-vehicle-type"
                type="text"
                className="slip-vt-input"
                value={fields.vehicleType}
                onChange={(e) => updateField("vehicleType", e.target.value)}
              />
            </div>

            <button
              type="button"
              className="slip-vt-ac-btn"
              onClick={cycleAcOption}
              title="Click to switch AC / Non AC"
            >
              {fields.acOption}
            </button>
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-driver-name">Driver&apos;s Name :</label>
            <input
              id="slip-driver-name"
              type="text"
              className="slip-vt-input"
              value={fields.driverName}
              onChange={(e) => updateField("driverName", e.target.value)}
            />
          </div>

          <div className="slip-vt-quad">
            <div className="slip-vt-line">
              <span>Start Time :</span>
              <span className="slip-vt-readonly">{startingTime}</span>
            </div>
            <div className="slip-vt-line">
              <span>Close Time :</span>
              <span className="slip-vt-readonly">{closingTime}</span>
            </div>
            <div className="slip-vt-line">
              <span>Total Hrs :</span>
              <span className="slip-vt-readonly">{totalHrs}</span>
            </div>
            <div className="slip-vt-line">
              <label htmlFor="slip-extra-hours">Extra hours :</label>
              <input
                id="slip-extra-hours"
                type="text"
                className="slip-vt-input"
                value={fields.extraHours}
                onChange={(e) => updateField("extraHours", e.target.value)}
              />
            </div>
          </div>

          <div className="slip-vt-quad">
            <div className="slip-vt-line">
              <span>Start Km :</span>
              <span className="slip-vt-readonly">
                {d.startKm !== null ? String(d.startKm) : ""}
              </span>
            </div>
            <div className="slip-vt-line">
              <span>Close Km :</span>
              <span className="slip-vt-readonly">
                {d.endKm !== null ? String(d.endKm) : ""}
              </span>
            </div>
            <div className="slip-vt-line">
              <span>Total Kms :</span>
              <span className="slip-vt-readonly">
                {totalKm !== null ? `${totalKm} km` : ""}
              </span>
            </div>
            <div className="slip-vt-line">
              <label htmlFor="slip-extra-km">Extra km :</label>
              <input
                id="slip-extra-km"
                type="text"
                className="slip-vt-input"
                value={fields.extraKm}
                onChange={(e) => updateField("extraKm", e.target.value)}
              />
            </div>
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-night-halt">Night halt / Night house :</label>
            <input
              id="slip-night-halt"
              type="text"
              className="slip-vt-input"
              value={fields.nightHalt}
              onChange={(e) => updateField("nightHalt", e.target.value)}
            />
          </div>

          <div className="slip-vt-line slip-vt-spaced">
            <label htmlFor="slip-toll-parking">Toll &amp; Parking:</label>
            <input
              id="slip-toll-parking"
              type="text"
              className="slip-vt-input"
              value={fields.tollParking}
              onChange={(e) => updateField("tollParking", e.target.value)}
            />
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-user-name">User&apos;s Name :</label>
            <input
              id="slip-user-name"
              type="text"
              className="slip-vt-input"
              value={fields.userName}
              onChange={(e) => updateField("userName", e.target.value)}
            />
          </div>

          <div className="slip-vt-line slip-vt-signature-row">
            <span>User&apos;s Signature :</span>
            <div className="slip-vt-sig-area">
              {d.signature ? (
                <img
                  src={d.signature}
                  alt="Customer signature"
                  className="slip-vt-sig-img"
                />
              ) : (
                <span className="slip-vt-unsigned">Customer signature pending</span>
              )}
            </div>
          </div>

          <div className="slip-vt-line">
            <label htmlFor="slip-next-day">Instructions for Next Day :</label>
            <input
              id="slip-next-day"
              type="text"
              className="slip-vt-input"
              value={fields.nextDayInstructions}
              onChange={(e) => updateField("nextDayInstructions", e.target.value)}
            />
          </div>
        </div>

        <div className="slip-vt-proprietor">
          <div className="slip-vt-for">
            For <strong>{COMPANY_INFO.name}</strong>
          </div>
          <div className="slip-vt-prop-line">
            <span>Proprietor</span>
          </div>
        </div>

        <ul className="slip-vt-terms">
          {COMPANY_INFO.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </article>
    </>
  );
}
