import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { ArrowRight, LocateFixed, MapPin, Search } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Brand from "./Brand";
import { useAuth } from "./AuthContext";
import { addCurrentLocation, buildSearchUrl } from "../utils/location";

export default function SiteLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [locationStatus, setLocationStatus] = useState("idle");
  const { user } = useAuth();

  useEffect(() => {
    setSearch(searchParams.get("search") ?? "");
    setCity(searchParams.get("city") ?? "");
    setLocationStatus(searchParams.has("latitude") && searchParams.has("longitude") ? "detected" : "idle");
  }, [location.pathname, location.search, searchParams]);

  const requestCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("unavailable");
      return;
    }
    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const params = new URLSearchParams(location.search);
        params.set("latitude", String(position.coords.latitude));
        params.set("longitude", String(position.coords.longitude));
        params.delete("city");
        setCity("");
        setLocationStatus("detected");
        navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
      },
      (error) => setLocationStatus(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    if (
      (user && user.role !== "patient")
      || searchParams.has("city")
      || (searchParams.has("latitude") && searchParams.has("longitude"))
    ) return;
    requestCurrentLocation();
  }, [location.pathname, location.search, requestCurrentLocation, searchParams, user?.role]);

  useEffect(() => {
    if (!location.hash) return;
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash, location.pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(buildSearchUrl(search, city, location.search));
  }

  function directoryHref(path: string) {
    return addCurrentLocation(path, location.search);
  }

  const cityPlaceholder = locationStatus === "requesting"
    ? "Finding your location…"
    : locationStatus === "detected"
      ? "Near your location"
      : locationStatus === "denied"
        ? "Location access blocked"
        : locationStatus === "unavailable"
          ? "Location unavailable"
          : "Any city";

  return <div className="page-shell">
    <header className="topbar">
      <Link className="brand-link" to="/" aria-label="GetTogether home"><Brand /></Link>
      <form className="nav-search" role="search" onSubmit={submitSearch}>
        <Search size={17} aria-hidden="true" />
        <input aria-label="Search healthcare services" placeholder="Search doctors, hospitals, diagnostics..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <button className="header-search-submit" aria-label="Submit search"><ArrowRight size={16} /></button>
      </form>
      <div className="location-control">
        <label className="city-select"><MapPin size={16} aria-hidden="true" /><input aria-label="City" placeholder={cityPlaceholder} value={city} onChange={(event) => setCity(event.target.value)} /></label>
        <button type="button" className="locate-button" aria-label="Use my current location" title="Use my current location" disabled={locationStatus === "requesting"} onClick={requestCurrentLocation}>
          <LocateFixed size={17} aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Main navigation">
        <NavLink to={directoryHref("/hospitals")}>Hospitals</NavLink>
        <NavLink to={directoryHref("/doctors")}>Doctors</NavLink>
        <NavLink to={directoryHref("/diagnostics")}>Diagnostics</NavLink>
        <NavLink to="/assistant">Assistant</NavLink>
        <Link to="/#about">About</Link>
        {user?.role === "platform_admin" && <NavLink to="/platform">Platform admin</NavLink>}
        {user?.role === "facility_staff" && <NavLink to="/facility">Facility workspace</NavLink>}
        {user?.role === "patient" && <NavLink to="/bookings">My bookings</NavLink>}
      </nav>
      <Link className="login-link" to="/login">{user ? user.name : "Sign in"}</Link>
    </header>
    {children}
    <footer className="site-footer">
      <Link className="brand-link" to="/" aria-label="GetTogether home"><Brand /></Link>
      <span>Healthcare discovery, made simpler.</span>
      <span>© {new Date().getFullYear()} GetTogether</span>
    </footer>
  </div>;
}
