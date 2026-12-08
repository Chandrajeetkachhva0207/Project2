import { useState } from "react";
import { Download, Fuel, ReceiptText, CircleCheck, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTravels } from "./store";
import { expenseTotals, money, distance } from "./model";
import { PageHeading, StatCard, Empty } from "./components";
export function Reports() {
  const { duties, drivers } = useTravels();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const rows = duties.filter((d) => (!from || d.startDate >= from) && (!to || d.startDate <= to));
  const total = rows.reduce((n, d) => n + expenseTotals(d).total, 0);
  const fuel = rows.reduce((n, d) => n + expenseTotals(d).fuel, 0);
  const download = () => {
    const lines = [
      [
        "Duty ID",
        "Company",
        "Driver",
        "Date",
        "Status",
        "Distance km",
        "Fuel INR",
        "Parking INR",
        "Toll INR",
        "Other INR",
        "Total expenses INR",
      ],
      ...rows.map((d) => {
        const e = expenseTotals(d);
        return [
          d.id,
          d.company,
          drivers.find((x) => x.id === d.driverId)?.name ?? "",
          d.startDate,
          d.status,
          distance(d) ?? "",
          e.fuel,
          e.parking,
          e.toll,
          e.other,
          e.total,
        ];
      }),
    ];
    const csv = lines
      .map((row) =>
        row
          .map(
            (cell) =>
              `"${String(cell)
                .replace(/^[=+@-]/, "'$&")
                .replace(/"/g, '""')}"`,
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "vaishnavi-duty-report-demo.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <PageHeading
        title="Reports"
        description="A clear view of your journeys and recorded operating expenses."
      >
        <Button variant="outline" onClick={download} disabled={!rows.length}>
          <Download />
          Export CSV
        </Button>
      </PageHeading>
      <div className="report-filters">
        <label>
          From date
          <input
            aria-label="From date"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          To date
          <input
            aria-label="To date"
            type="date"
            min={from}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <Button
          variant="ghost"
          onClick={() => {
            setFrom("");
            setTo("");
          }}
        >
          Clear dates
        </Button>
      </div>
      {from && to && from > to && (
        <p role="alert" className="form-error">
          End date must be on or after the start date.
        </p>
      )}
      <div className="report-stats">
        <StatCard
          label="Duties in period"
          value={rows.length}
          icon={<ClipboardList />}
          note="Matching reporting period"
        />
        <StatCard
          label="Completed"
          value={rows.filter((d) => d.status === "completed").length}
          icon={<CircleCheck />}
          note="Completed journeys"
          tone="green"
        />
        <StatCard
          label="Fuel Expenses"
          value={money(fuel)}
          icon={<Fuel />}
          note="Recorded fuel transactions"
          tone="blue"
        />
        <StatCard
          label="Total Expenses"
          value={money(total)}
          icon={<ReceiptText />}
          note="Fuel, parking, toll & other"
          tone="amber"
        />
      </div>
      <section className="records-section">
        <div className="section-title">
          <h2>Duty expense report</h2>
          <span className="muted-note">{rows.length} records</span>
        </div>
        {rows.length ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Duty ID</th>
                  <th>Customer</th>
                  <th>Distance</th>
                  <th>Fuel</th>
                  <th>Parking</th>
                  <th>Toll</th>
                  <th>Other</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const e = expenseTotals(d);
                  return (
                    <tr key={d.id}>
                      <td>
                        <strong className="duty-code">{d.id}</strong>
                      </td>
                      <td>{d.company}</td>
                      <td>{distance(d) === null ? "—" : `${distance(d)} km`}</td>
                      <td>{money(e.fuel)}</td>
                      <td>{money(e.parking)}</td>
                      <td>{money(e.toll)}</td>
                      <td>{money(e.other)}</td>
                      <td>
                        <strong>{money(e.total)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={7}>Total recorded expenses</td>
                  <td>
                    <strong>{money(total)}</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <Empty />
        )}
      </section>
    </>
  );
}
