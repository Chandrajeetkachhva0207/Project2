
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/features/auth/AuthProvider";
import { apiRequest } from "@/lib/api";
import type {
  Customer,
  Driver,
  Duty,
  Vehicle,
  Fuel,
  Expense,
} from "./model";

type StoredDuty = Duty & {
  dbId: string;
};

type DriverCredentials = {
  name: string;
  username: string;
  password: string;
  mobile: string;
  email?: string;
  license?: string;
};

type ApiReference =
  | string
  | {
      _id?: string;
      id?: string;
      name?: string;
      registration?: string;
    }
  | null
  | undefined;

type ApiDuty = {
  _id: string;
  dutyCode?: string;
  company?: string;
  passenger?: string;
  mobile?: string;
  driver?: ApiReference;
  vehicle?: ApiReference;
  customer?: ApiReference;
  reportingDate?: string;
  reportingTime?: string;
  startDate?: string;
  endDate?: string;
  pickup?: string;
  destination?: string;
  route?: string;
  instructions?: string;
  status: Duty["status"];
  startKm?: number | null;
  endKm?: number | null;
  startedAt?: string;
  endedAt?: string;
  signature?: string;
  signedAt?: string;
  fuel?: Array<Partial<Fuel> & { _id?: string }>;
  expenses?: Array<Partial<Expense> & { _id?: string }>;
};

function getId(value: ApiReference): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id ?? value.id ?? "";
}

function getToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("vaishnavi_auth_token") ?? "";
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return apiRequest<T>(endpoint, options, token);
}

type ApiDriver = {
  _id?: string;
  id?: string;
  name?: string;
  mobile?: string;
  email?: string;
  license?: string;
  active?: boolean;
};

type ApiVehicle = {
  _id?: string;
  id?: string;
  name?: string;
  registration?: string;
  category?: string;
  fuel?: string;
  seats?: number;
  active?: boolean;
};

type ApiCustomer = {
  _id?: string;
  id?: string;
  name?: string;
  contact?: string;
  mobile?: string;
  email?: string;
  address?: string;
};

function mapDriver(row: ApiDriver): Driver {
  return {
    id: String(row._id ?? row.id ?? ""),
    name: row.name ?? "",
    mobile: row.mobile ?? "",
    email: row.email ?? "",
    license: row.license ?? "",
    active: row.active ?? true,
  };
}

function mapVehicle(row: ApiVehicle): Vehicle {
  return {
    id: String(row._id ?? row.id ?? ""),
    name: row.name ?? "",
    registration: row.registration ?? "",
    category: row.category ?? "",
    fuel: row.fuel ?? "",
    seats: Number(row.seats ?? 0),
    active: row.active ?? true,
  };
}

function mapCustomer(row: ApiCustomer): Customer {
  return {
    id: String(row._id ?? row.id ?? ""),
    name: row.name ?? "",
    contact: row.contact ?? "",
    mobile: row.mobile ?? "",
    email: row.email ?? "",
    address: row.address ?? "",
  };
}

function mapDuty(row: ApiDuty): StoredDuty {
  return {
    dbId: row._id,
    id: row.dutyCode ?? row._id,
    company: row.company ?? "",
    passenger: row.passenger ?? "",
    mobile: row.mobile ?? "",
    driverId: getId(row.driver),
    vehicleId: getId(row.vehicle),
    reportingDate: row.reportingDate ?? "",
    reportingTime: row.reportingTime ?? "",
    startDate: row.startDate ?? "",
    endDate: row.endDate ?? "",
    pickup: row.pickup ?? "",
    destination: row.destination ?? "",
    route: row.route ?? "",
    instructions: row.instructions ?? "",
    status: row.status ?? "upcoming",
    startKm: row.startKm ?? null,
    endKm: row.endKm ?? null,
    startedAt: row.startedAt ?? "",
    endedAt: row.endedAt ?? "",
    signature: row.signature ?? "",
    signedAt: row.signedAt ?? "",
    fuel: (row.fuel ?? []).map((f) => ({
      id: f.id ?? f._id ?? crypto.randomUUID(),
      litres: Number(f.litres ?? 0),
      amount: Number(f.amount ?? 0),
      date: f.date ?? "",
      receipt: f.receipt ?? "",
      station: f.station ?? "",
    })),
    expenses: (row.expenses ?? []).map((e) => ({
      id: e.id ?? e._id ?? crypto.randomUUID(),
      kind: e.kind ?? "Other",
      amount: Number(e.amount ?? 0),
      description: e.description ?? "",
      receipt: e.receipt ?? "",
    })),
  };
}

function dutyPayload(
  duty: Duty,
  customers: Customer[],
) {
  const customer = customers.find(
    (c) => c.name.toLowerCase() === duty.company.trim().toLowerCase(),
  );

  return {
    dutyCode: duty.id,
    company: duty.company,
    passenger: duty.passenger,
    mobile: duty.mobile,
    driver: duty.driverId,
    vehicle: duty.vehicleId,
    customer: customer?.id || null,
    reportingDate: duty.reportingDate,
    reportingTime: duty.reportingTime,
    startDate: duty.startDate,
    endDate: duty.endDate,
    pickup: duty.pickup,
    destination: duty.destination,
    route: duty.route,
    instructions: duty.instructions,
    status: duty.status,
    startKm: duty.startKm,
    endKm: duty.endKm,
    startedAt: duty.startedAt || null,
    endedAt: duty.endedAt || null,
    signature: duty.signature,
    signedAt: duty.signedAt || null,
    fuel: duty.fuel,
    expenses: duty.expenses,
  };
}

function useRepository() {
  const { user, loading: authLoading } = useAuth();
  const [duties, setDuties] = useState<StoredDuty[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [driverId, setDriverId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

async function refresh() {
  // Do not load records until the user's role is known.
  if (authLoading) return;

  setLoading(true);
  setError("");

  try {
    if (user?.role === "admin") {
      const [dutyRows, driverRows, vehicleRows, customerRows] =
        await Promise.all([
          request<ApiDuty[]>("/duties"),
          request<ApiDriver[]>("/drivers"),
          request<ApiVehicle[]>("/vehicles"),
          request<ApiCustomer[]>("/customers"),
        ]);

      setDuties(dutyRows.map(mapDuty));
      setDrivers(driverRows.map(mapDriver));
      setVehicles(vehicleRows.map(mapVehicle));
      setCustomers(customerRows.map(mapCustomer));
    } else if (user?.role === "driver") {
      // Drivers can access their assigned duties and vehicles only.
      const [dutyRows, vehicleRows] = await Promise.all([
        request<ApiDuty[]>("/duties"),
        request<ApiVehicle[]>("/vehicles"),
      ]);

      setDuties(dutyRows.map(mapDuty));
      setVehicles(vehicleRows.map(mapVehicle));

      // These admin-only lists are not needed in the driver dashboard.
      setDrivers([]);
      setCustomers([]);
    } else {
      throw new Error("Unable to identify your account role. Please log in again.");
    }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to load database records.";

    setError(message);
    throw err;
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  if (authLoading) return;

  if (!getToken() || !user) {
    setLoading(false);
    setError("Please log in to load your records.");
    return;
  }

  void refresh().catch(() => {});
}, [authLoading, user?.role, user?.id]);

  // DRIVER OPERATIONS

  async function createDriver(credentials: DriverCredentials) {
    const response = await request<{
      driver: ApiDriver;
      login: { username: string };
    }>("/auth/drivers", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    const driver = mapDriver(response.driver);

    setDrivers((rows) => [driver, ...rows]);

    return response;
  }

  async function saveDriver(row: Driver) {
    const response = await request<ApiDriver>(`/drivers/${row.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: row.name,
        mobile: row.mobile,
        email: row.email,
        license: row.license,
        active: row.active,
      }),
    });

    const updated = mapDriver(response);

    setDrivers((rows) =>
      rows.map((d) => (d.id === updated.id ? updated : d)),
    );
  }

  async function removeDriver(id: string) {
    await request(`/drivers/${id}`, { method: "DELETE" });

    setDrivers((rows) => rows.filter((d) => d.id !== id));
  }

  // VEHICLE OPERATIONS

  async function saveVehicle(row: Vehicle) {
    const existing = vehicles.some((v) => v.id === row.id);

    const response = await request<ApiVehicle>(
      existing ? `/vehicles/${row.id}` : "/vehicles",
      {
        method: existing ? "PATCH" : "POST",
        body: JSON.stringify({
          name: row.name,
          registration: row.registration,
          category: row.category,
          fuel: row.fuel,
          seats: row.seats,
          active: row.active,
        }),
      },
    );

    const updated = mapVehicle(response);

    setVehicles((rows) =>
      existing
        ? rows.map((v) => (v.id === updated.id ? updated : v))
        : [updated, ...rows],
    );
  }

  async function removeVehicle(id: string) {
    await request(`/vehicles/${id}`, { method: "DELETE" });
    setVehicles((rows) => rows.filter((v) => v.id !== id));
  }

  // CUSTOMER OPERATIONS

  async function saveCustomer(row: Customer) {
    const existing = customers.some((c) => c.id === row.id);

    const response = await request<ApiCustomer>(
      existing ? `/customers/${row.id}` : "/customers",
      {
        method: existing ? "PATCH" : "POST",
        body: JSON.stringify({
          name: row.name,
          contact: row.contact,
          mobile: row.mobile,
          email: row.email,
          address: row.address,
        }),
      },
    );

    const updated = mapCustomer(response);

    setCustomers((rows) =>
      existing
        ? rows.map((c) => (c.id === updated.id ? updated : c))
        : [updated, ...rows],
    );
  }

  async function removeCustomer(id: string) {
    await request(`/customers/${id}`, { method: "DELETE" });
    setCustomers((rows) => rows.filter((c) => c.id !== id));
  }

  // DUTY OPERATIONS

  async function saveDuty(duty: Duty) {
    const existing = duties.find((d) => d.id === duty.id);

    const response = await request<ApiDuty>(
      existing ? `/duties/${existing.dbId}` : "/duties",
      {
        method: existing ? "PATCH" : "POST",
        body: JSON.stringify(
          existing
            ? {
                company: duty.company,
                passenger: duty.passenger,
                mobile: duty.mobile,
                driver: duty.driverId,
                vehicle: duty.vehicleId,
                customer:
                  customers.find(
                    (c) =>
                      c.name.toLowerCase() ===
                      duty.company.trim().toLowerCase(),
                  )?.id ?? null,
                reportingDate: duty.reportingDate,
                reportingTime: duty.reportingTime,
                startDate: duty.startDate,
                endDate: duty.endDate,
                pickup: duty.pickup,
                destination: duty.destination,
                route: duty.route,
                instructions: duty.instructions,
                status: duty.status,
                startKm: duty.startKm,
                endKm: duty.endKm,
                startedAt: duty.startedAt || null,
                endedAt: duty.endedAt || null,
                signature: duty.signature,
                signedAt: duty.signedAt || null,
                fuel: duty.fuel,
                expenses: duty.expenses,
              }
            : dutyPayload(duty, customers),
        ),
      },
    );

    const updated = mapDuty(response);

    setDuties((rows) =>
      existing
        ? rows.map((d) => (d.id === existing.id ? updated : d))
        : [updated, ...rows],
    );
  }

  async function removeDuty(id: string) {
    const existing = duties.find((d) => d.id === id);

    if (!existing) return;

    await request(`/duties/${existing.dbId}`, {
      method: "DELETE",
    });

    setDuties((rows) => rows.filter((d) => d.id !== id));
  }

  return {
    duties,
    drivers,
    vehicles,
    customers,
    driverId,
    setDriverId,
    loading,
    error,
    refresh,
    createDriver,
    saveDuty,
    removeDuty,
    saveDriver,
    saveVehicle,
    saveCustomer,
    removeDriver,
    removeVehicle,
    removeCustomer,
  };
}

const RepositoryContext = createContext<
  ReturnType<typeof useRepository> | null
>(null);

export function TravelsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const value = useRepository();

  return (
    <RepositoryContext.Provider value={value}>
      {children}
    </RepositoryContext.Provider>
  );
}

export function useTravels() {
  const value = useContext(RepositoryContext);

  if (!value) {
    throw new Error("Travel repository is unavailable.");
  }

  return value;
}
