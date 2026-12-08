
import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  CarFront,
  Building2,
  CircleCheck,
  ChartNoAxesCombined,
  ChevronRight,
  Plus,
  Menu,
  X,
  PanelLeftClose,
  Route,
  ArrowRight,
  CalendarDays,
  Search,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { useTravels } from "./store";
import type { Duty, Status } from "./model";
import { reportingDate } from "./model";

const navigation = [
  { to: "/" as const, title: "Dashboard", icon: LayoutDashboard },
  { to: "/duties" as const, title: "Manage Duties", icon: ClipboardList },
  { to: "/drivers" as const, title: "Drivers", icon: Users },
  { to: "/vehicles" as const, title: "Vehicles", icon: CarFront },
  { to: "/customers" as const, title: "Customers", icon: Building2 },
  { to: "/completed" as const, title: "Completed Duties", icon: CircleCheck },
  { to: "/reports" as const, title: "Reports", icon: ChartNoAxesCombined },
];

export function Brand() {
  return (
    <div className="brand">
      <div className="brand-logo-wrap">
        <img
          src="/vaishnavi-logo.png"
          alt="Vaishnavi Travels"
          className="brand-logo"
        />
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = useLocation({ select: (l) => l.pathname });
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  const { duties } = useTravels();
  const { user, logout } = useAuth();

  const driverView = user?.role === "driver";
  const homePath = driverView ? "/driver" : "/";

  const activeDutyCount = duties.filter(
    (d) => d.status === "upcoming" || d.status === "ongoing",
  ).length;

  const active = navigation.find((n) =>
    n.to === "/" ? path === "/" : path.startsWith(n.to),
  );

  const driverNavActive =
    path === "/driver" || path.startsWith("/duties/");

  async function handleLogout() {
    try {
      await logout();
      setOpen(false);
      await navigate({ to: "/login" });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <div className="workspace">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <Link
          to={homePath}
          className="brand-link"
          onClick={() => setOpen(false)}
        >
          <Brand />
        </Link>

        <div className="workspace-name">
          <span className="workspace-dot" />
          {driverView ? "Driver workspace" : "Admin workspace"}
        </div>

        <span className="nav-label">WORKSPACE</span>

        <nav aria-label="Main navigation">
          {driverView ? (
            <Link
              to="/driver"
              onClick={() => setOpen(false)}
              className={`nav-item ${driverNavActive ? "nav-active" : ""}`}
            >
              <Route size={19} />
              <span>My Assigned Duties</span>
            </Link>
          ) : (
            navigation.map(({ to, title, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`nav-item ${
                  to === "/"
                    ? path === "/"
                      ? "nav-active"
                      : ""
                    : path.startsWith(to)
                      ? "nav-active"
                      : ""
                }`}
              >
                <Icon size={19} />
                <span>{title}</span>

                {title === "Manage Duties" && (
                  <span className="nav-count">{activeDutyCount}</span>
                )}
              </Link>
            ))
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {user?.name
                ?.split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase() || "VT"}
            </div>

            <div>
              <strong>{user?.name || "Vaishnavi Travels"}</strong>
              <span>{driverView ? "Driver account" : "Administrator"}</span>
            </div>

            <PanelLeftClose size={16} />
          </div>

          <Button
            variant="ghost"
            className="nav-item logout-button"
            onClick={() => void handleLogout()}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </Button>
        </div>

        <Button
          className="sidebar-close"
          variant="ghost"
          size="icon"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        >
          <X />
        </Button>
      </aside>

      {open && (
        <div className="nav-scrim" onClick={() => setOpen(false)} />
      )}

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </Button>

            <span>Workspace</span>
            <ChevronRight size={14} />

            <strong>
              {driverView
                ? path === "/driver"
                  ? "My Assigned Duties"
                  : "Duty Details"
                : active?.title ?? "Duty Management"}
            </strong>
          </div>

          <div className="topbar-right">
            <div className="sidebar-user topbar-user">
              <div className="avatar avatar-small">
                {user?.name
                  ?.split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase() || "VT"}
              </div>

              <div>
                <strong>{user?.name || "User"}</strong>
                <span>{driverView ? "Driver" : "Admin"}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>

        <footer className="workspace-footer">
          <span>© 2026 Vaishnavi Travels</span>
          <span>Digital Duty Management</span>
        </footer>
      </div>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`status status-${status}`}>
      <span />
      {status === "ongoing"
        ? "Ongoing"
        : status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function Initials({ name }: { name: string }) {
  return (
    <span className="person-initials">
      {name
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}

export function Empty({
  title = "No records found",
  description = "Try adjusting your search or filters.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="empty-state">
      <ClipboardList size={32} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export function NewDutyButton() {
  return (
    <Button asChild>
      <Link to="/duties/create">
        <Plus />
        Create Duty
      </Link>
    </Button>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function DutyTable({
  duties,
  compact = false,
}: {
  duties: Duty[];
  compact?: boolean;
}) {
  const { drivers, vehicles } = useTravels();

  if (!duties.length) return <Empty />;

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Duty / Customer</th>
            <th>Route</th>
            <th>Driver / Vehicle</th>
            <th>Reporting</th>
            <th>Status</th>
            <th>
              <span className="sr-only">View</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {duties.slice(0, compact ? 5 : duties.length).map((d) => (
            <tr key={d.id}>
              <td>
                <Link
                  to="/duties/$dutyId"
                  params={{ dutyId: d.id }}
                  className="duty-code"
                >
                  {d.id}
                </Link>
                <span className="cell-secondary">{d.company}</span>
              </td>

              <td>
                <div className="table-route">
                  <span className="route-pin" />
                  {d.pickup}
                </div>
                <div className="table-route destination">
                  <span className="route-pin" />
                  {d.destination}
                </div>
              </td>

              <td>
                <span className="cell-primary">
                  {drivers.find((r) => r.id === d.driverId)?.name ?? "Unassigned"}
                </span>
                <span className="cell-secondary vehicle-number">
                  {vehicles.find((r) => r.id === d.vehicleId)?.registration ?? "Unassigned"}
                </span>
              </td>

              <td>
                <span className="cell-primary">
                  {reportingDate(d.reportingDate)}
                </span>
                <span className="cell-secondary">{d.reportingTime}</span>
              </td>

              <td>
                <StatusBadge status={d.status} />
              </td>

              <td>
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  aria-label={`View ${d.id}`}
                >
                  <Link
                    to="/duties/$dutyId"
                    params={{ dutyId: d.id }}
                  >
                    <ChevronRight />
                  </Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SectionTitle({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  note,
  tone = "teal",
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  note: string;
  tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon tone-${tone}`}>{icon}</div>
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-note">{note}</div>
    </div>
  );
}

export function DateLabel() {
  const formatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  return (
    <div className="date-label">
      <CalendarDays size={16} />
      {formatted}
    </div>
  );
}

export function ViewAll({
  to = "/duties",
}: {
  to?: "/duties" | "/completed";
}) {
  return (
    <Link className="text-link" to={to}>
      View all
      <ArrowRight size={15} />
    </Link>
  );
}
