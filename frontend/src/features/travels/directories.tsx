
import { useState, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTravels } from "./store";
import { PageHeading, SearchField, Empty, Initials } from "./components";
import { Field, Modal } from "./duties";
import type { Customer, Driver, Vehicle } from "./model";

type Kind = "drivers" | "vehicles" | "customers";

export function Directory({ kind }: { kind: Kind }) {
  const repo = useTravels();

  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");
  const [formId, setFormId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const title = kind[0]?.toUpperCase() + kind.slice(1);
  const singular = kind.slice(0, -1);

  const list = repo[kind].filter(
    (row) =>
      JSON.stringify(row).toLowerCase().includes(query.toLowerCase()) &&
      (active === "all" ||
        !("active" in row) ||
        row.active === (active === "active")),
  );

  async function remove(id: string) {
    const row = repo[kind].find((r) => r.id === id);

    const assigned = repo.duties.some((d) =>
      kind === "drivers"
        ? d.driverId === id
        : kind === "vehicles"
          ? d.vehicleId === id
          : d.company === row?.name,
    );

    if (assigned) {
      toast.error(
        `This ${singular} has duty records. Keep it to preserve the assignment history.`,
      );
      setDeleteId(null);
      return;
    }

    try {
      setDeleting(true);

      if (kind === "drivers") {
        await repo.removeDriver(id);
      } else if (kind === "vehicles") {
        await repo.removeVehicle(id);
      } else {
        await repo.removeCustomer(id);
      }

      toast.success(`${singular} deleted successfully.`);
      setDeleteId(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : `Unable to delete ${singular}.`,
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeading
        title={title}
        description={
          kind === "drivers"
            ? "Your people behind every successful journey."
            : kind === "vehicles"
              ? "Keep your fleet organized and ready for the road."
              : "Manage your customers and passengers."
        }
      >
        <Button onClick={() => setFormId("new")}>
          <Plus />
          Add {singular}
        </Button>
      </PageHeading>

      <div className="list-toolbar">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder={`Search ${kind}…`}
        />

        {kind !== "customers" && (
          <select
            aria-label="Filter active status"
            value={active}
            onChange={(e) => setActive(e.target.value)}
          >
            <option value="all">All records</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        )}

        <span className="record-count">
          {list.length} {kind}
        </span>
      </div>

      <section className="records-section">
        {!list.length ? (
          <Empty />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    {kind === "vehicles"
                      ? "Vehicle"
                      : kind === "customers"
                        ? "Customer / Passenger"
                        : "Driver"}
                  </th>

                  <th>
                    {kind === "vehicles"
                      ? "Registration"
                      : kind === "customers"
                        ? "Mobile number"
                        : "Contact"}
                  </th>

                  <th>
                    {kind === "drivers"
                      ? "Driving licence"
                      : kind === "vehicles"
                        ? "Category / Fuel"
                        : "Customer"}
                  </th>

                  <th>{kind === "customers" ? "Email" : "Status"}</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {list.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="directory-person">
                        <Initials name={row.name} />
                        <strong>{row.name}</strong>
                      </div>
                    </td>

                    <td>
                      {"registration" in row ? (
                        <span className="vehicle-number">
                          {row.registration}
                        </span>
                      ) : (
                        <>
                          <span className="cell-primary">
                            {"contact" in row
                              ? row.contact || row.mobile
                              : row.mobile}
                          </span>

                          <span className="cell-secondary">
                            {"contact" in row
                              ? row.mobile
                              : row.email}
                          </span>
                        </>
                      )}
                    </td>

                    <td>
                      {"license" in row
                        ? row.license
                        : "category" in row
                          ? `${row.category} · ${row.fuel} · ${row.seats} seats`
                          : "Customer"}
                    </td>

                    <td>
                      {"active" in row ? (
                        <span
                          className={`status ${
                            row.active
                              ? "status-completed"
                              : "status-cancelled"
                          }`}
                        >
                          <span />
                          {row.active ? "Active" : "Inactive"}
                        </span>
                      ) : (
                        row.email || "—"
                      )}
                    </td>

                    <td>
                      <div className="table-actions">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${row.name}`}
                          title="Edit"
                          onClick={() => setFormId(row.id)}
                        >
                          <Pencil />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${row.name}`}
                          title="Delete"
                          onClick={() => setDeleteId(row.id)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formId !== null && (
        <Modal
          title={`${formId === "new" ? "Add" : "Edit"} ${singular}`}
          onClose={() => setFormId(null)}
        >
          <DirectoryForm
            kind={kind}
            id={formId}
            onDone={() => setFormId(null)}
          />
        </Modal>
      )}

      {deleteId && (
        <Modal
          title={`Delete ${singular}?`}
          onClose={() => !deleting && setDeleteId(null)}
        >
          <p>Records with existing duties cannot be deleted.</p>

          <div className="form-actions">
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteId(null)}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void remove(deleteId)}
            >
              {deleting ? "Deleting..." : `Delete ${singular}`}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function DirectoryForm({
  kind,
  id,
  onDone,
}: {
  kind: Kind;
  id: string;
  onDone: () => void;
}) {
  const repo = useTravels();

  const existing = repo[kind].find((r) => r.id === id);
  const isNew = id === "new";

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [values, setValues] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {
      name: "",
      mobile: "",
      email: "",
      license: "",
      username: "",
      password: "",
      registration: "",
      category: "Sedan",
      fuel: "Diesel",
      seats: "4",
      contact: "",
      address: "",
      active: "true",
    };

    if (existing) {
      for (const [key, value] of Object.entries(existing)) {
        defaults[key] = String(value ?? "");
      }
    }

    return defaults;
  });

  const input = (
    key: string,
    label: string,
    required = false,
    type = "text",
  ) => (
    <Field key={key} label={label} required={required}>
      <input
        required={required}
        type={type}
        min={type === "number" ? 1 : undefined}
        value={values[key] ?? ""}
        onChange={(e) =>
          setValues((v) => ({ ...v, [key]: e.target.value }))
        }
      />
    </Field>
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const name = values["name"]?.trim() ?? "";
    const mobile = values["mobile"]?.trim() ?? "";

    if (
      !name ||
      (kind !== "vehicles" &&
        !/^\+?[\d\s-]{10,15}$/.test(mobile))
    ) {
      setError("Enter a name and a valid mobile number.");
      return;
    }

    if (kind === "drivers") {
      if (isNew) {
        const username = values["username"]?.trim().toLowerCase() ?? "";
        const password = values["password"] ?? "";

        if (!username || !password) {
          setError("Username and password are required for a new driver.");
          return;
        }

        if (password.length < 8) {
          setError("Driver password must contain at least 8 characters.");
          return;
        }
      }

      if (!values["license"]?.trim()) {
        setError("Enter the driving licence number.");
        return;
      }
    }

    try {
      setSaving(true);

      if (kind === "drivers") {
        const row: Driver = {
          id: existing?.id ?? "",
          name,
          mobile,
          email: values["email"] ?? "",
          license: values["license"] ?? "",
          active: values["active"] === "true",
        };

        if (isNew) {
          const response = await repo.createDriver({
            name,
            username: (values["username"] ?? "").trim().toLowerCase(),
            password: values["password"] ?? "",
            mobile,
            email: values["email"] ?? "",
            license: values["license"] ?? "",
          });

          if (values["active"] === "false") {
            await repo.saveDriver({
              ...row,
              id: String(response.driver._id ?? response.driver.id),
              active: false,
            });
          }
        } else {
          await repo.saveDriver(row);
        }
      } else if (kind === "vehicles") {
        const registration =
          values["registration"]?.trim().toUpperCase() ?? "";

        if (
          !registration ||
          repo.vehicles.some(
            (v) =>
              v.id !== existing?.id &&
              v.registration.replace(/\s/g, "") ===
                registration.replace(/\s/g, ""),
          )
        ) {
          setError("Enter a unique vehicle registration number.");
          return;
        }

        const row: Vehicle = {
          id: existing?.id ?? "",
          name,
          registration,
          category: values["category"] ?? "Sedan",
          fuel: values["fuel"] ?? "Diesel",
          seats: Number(values["seats"]),
          active: values["active"] === "true",
        };

        if (!Number.isInteger(row.seats) || row.seats < 1) {
          setError("Seating capacity must be a positive whole number.");
          return;
        }

        await repo.saveVehicle(row);
      } else {
        const row: Customer = {
          id: existing?.id ?? "",
          name,
          mobile,
          email: values["email"]?.trim() ?? "",
          contact: "",
          address: "",
        };

        await repo.saveCustomer(row);
      }

      toast.success(
        `${singularName(kind)} ${existing ? "updated" : "added"} successfully.`,
      );

      onDone();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `Unable to save ${singularName(kind)}.`;

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)}>
      <div className="form-grid">
        {input(
          "name",
          kind === "vehicles"
            ? "Vehicle model"
            : kind === "customers"
              ? "Customer / Passenger name"
              : "Full name",
          true,
        )}

        {kind !== "vehicles" && (
          <>
            {input("mobile", "Mobile number", true, "tel")}
            {input("email", "Email address", false, "email")}
          </>
        )}

        {kind === "drivers" && (
          <>
            {input("license", "Driving licence number", true)}

            {isNew && (
              <>
                {input("username", "Login username", true)}
                {input("password", "Login password", true, "password")}

                <p className="muted-note">
                  The driver will use these credentials to log in.
                  Password must contain at least 8 characters.
                </p>
              </>
            )}
          </>
        )}

        {kind === "vehicles" && (
          <>
            {input("registration", "Registration number", true)}
            {input("category", "Category", true)}
            {input("fuel", "Fuel type", true)}
            {input("seats", "Seating capacity", true, "number")}
          </>
        )}

        {kind !== "customers" && (
          <Field label="Status">
            <select
              value={values["active"] ?? "true"}
              onChange={(e) =>
                setValues((v) => ({ ...v, active: e.target.value }))
              }
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </Field>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={onDone}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          <Save />
          {saving ? "Saving..." : `Save ${singularName(kind)}`}
        </Button>
      </div>
    </form>
  );
}

function singularName(kind: Kind) {
  return kind.slice(0, -1);
}
