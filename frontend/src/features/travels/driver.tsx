
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  MapPin,
  Clock3,
  CarFront,
  CalendarDays,
  CircleCheck,
  Route,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiRequest } from "@/lib/api";
import { shortDate, type Status } from "./model";
import { Empty, PageHeading, StatCard, StatusBadge } from "./components";

type DriverDuty = {
  id: string;
  company: string;
  passenger: string;
  mobile: string;
  reportingDate: string;
  reportingTime: string;
  pickup: string;
  destination: string;
  status: Status;
  vehicleRegistration: string;
};

type ApiDuty = {
  _id: string;
  dutyCode?: string;
  company?: string;
  passenger?: string;
  mobile?: string;
  reportingDate?: string;
  reportingTime?: string;
  pickup?: string;
  destination?: string;
  status: Status;
  vehicle?: {
    registration?: string;
  } | null;
};

export function DriverDashboard() {
  const { user } = useAuth();

  const [duties, setDuties] = useState<DriverDuty[]>([]);
  const [status, setStatus] = useState<Status>("ongoing");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDuties() {
      try {
        setLoading(true);
        setError("");

        const token = window.localStorage.getItem("vaishnavi_auth_token");

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const response = await apiRequest<ApiDuty[]>(
          "/duties",
          {},
          token
        );

        if (!active) return;

        if (!Array.isArray(response)) {
          throw new Error("Invalid duties response from server.");
        }

        const formattedDuties: DriverDuty[] = response.map((d) => ({
          // Important: Store uses dutyCode as the duty ID.
          id: d.dutyCode || d._id,

          company: d.company || "Company not provided",
          passenger: d.passenger || "Passenger not provided",
          mobile: d.mobile || "",
          reportingDate: d.reportingDate || "",
          reportingTime: d.reportingTime || "",
          pickup: d.pickup || "Pickup not provided",
          destination: d.destination || "Destination not provided",
          status: d.status,
          vehicleRegistration:
            d.vehicle?.registration || "Vehicle not assigned",
        }));

        setDuties(formattedDuties);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your duties."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (user?.id) {
      loadDuties();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

  const assigned = duties.filter(
    (d) => d.status !== "cancelled"
  );

  const rows = assigned.filter(
    (d) => d.status === status
  );

  return (
    <>
      <PageHeading
        eyebrow="DRIVER WORKSPACE"
        title={`Hello, ${user?.name?.split(" ")[0] ?? "Driver"}`}
        description="Your assigned journeys and upcoming duties."
      />

      <div className="driver-stats">
        <StatCard
          label="Upcoming"
          value={assigned.filter((d) => d.status === "upcoming").length}
          icon={<CalendarDays />}
          note="Your next journeys"
          tone="blue"
        />

        <StatCard
          label="Ongoing"
          value={assigned.filter((d) => d.status === "ongoing").length}
          icon={<Route />}
          note="Currently active duties"
        />

        <StatCard
          label="Completed"
          value={assigned.filter((d) => d.status === "completed").length}
          icon={<CircleCheck />}
          note="Your finished duties"
          tone="green"
        />
      </div>

      <div className="tabs" role="tablist" aria-label="Driver duties">
        {(["ongoing", "upcoming", "completed"] as Status[]).map((s) => (
          <Button
            key={s}
            role="tab"
            aria-selected={status === s}
            variant="ghost"
            className={status === s ? "tab-active" : ""}
            onClick={() => setStatus(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
            <span>
              {assigned.filter((d) => d.status === s).length}
            </span>
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="muted-note">
          Loading your assigned duties...
        </p>
      ) : error ? (
        <div className="driver-duty">
          <p>{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="driver-duty-grid">
          {rows.length ? (
            rows.map((d) => (
              <article className="driver-duty" key={d.id}>
                <div className="driver-duty-top">
                  <strong>{d.id}</strong>
                  <StatusBadge status={d.status} />
                </div>

                <h2>{d.company}</h2>

                <span className="muted-note">
                  {d.passenger} · {d.mobile}
                </span>

                <div className="driver-journey">
                  <div>
                    <MapPin size={17} />
                    <span>{d.pickup}</span>
                  </div>

                  <span className="driver-journey-line" />

                  <div>
                    <MapPin size={17} />
                    <strong>{d.destination}</strong>
                  </div>
                </div>

                <div className="driver-duty-meta">
                  <span>
                    <Clock3 size={16} />
                    {shortDate(d.reportingDate)} · {d.reportingTime}
                  </span>

                  <span>
                    <CarFront size={16} />
                    {d.vehicleRegistration}
                  </span>
                </div>

                <Button asChild className="driver-open">
                  <Link
                    to="/duties/$dutyId"
                    params={{ dutyId: d.id }}
                  >
                    {d.status === "ongoing"
                      ? "Continue duty"
                      : d.status === "upcoming"
                        ? "View & start duty"
                        : "View completed duty"}

                    <ArrowRight />
                  </Link>
                </Button>
              </article>
            ))
          ) : (
            <Empty
              title={`No ${status} duties`}
              description="You currently have no duties in this category."
            />
          )}
        </div>
      )}
    </>
  );
}
