import { useEffect, useRef, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, CalendarDays, ChevronRight, ClipboardPlus, FlaskConical, HeartPulse, Search, ShieldCheck, Stethoscope } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getFacilities, type Facility } from "../api/client";
import FacilityCard from "../components/FacilityCard";
import SiteLayout from "../components/SiteLayout";
import { addCurrentLocation, buildSearchUrl } from "../utils/location";

const specialties = [
  { icon: Stethoscope, title: "General Medicine", subtitle: "MD" },
  { icon: HeartPulse, title: "General Physician", subtitle: "MBBS" },
  { icon: Activity, title: "Unani Medicine", subtitle: "BUMS" },
  { icon: ClipboardPlus, title: "Ayurveda", subtitle: "BAMS" },
  { icon: HeartPulse, title: "Homeopathy", subtitle: "BHMS" },
  { icon: ShieldCheck, title: "Surgery", subtitle: "MS" },
];
const diagnostics = [
  { icon: Activity, title: "Ultrasound Abdomen" },
  { icon: HeartPulse, title: "Pregnancy Scan" },
  { icon: FlaskConical, title: "Blood Test / Lab" },
  { icon: ClipboardPlus, title: "X-Ray / Imaging" },
  { icon: Activity, title: "MRI / CT Scan" },
  { icon: HeartPulse, title: "Heart Tests (ECG)" },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [error, setError] = useState("");
  const [facilitiesHaveMore, setFacilitiesHaveMore] = useState(false);
  const [loadingMoreFacilities, setLoadingMoreFacilities] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const facilitiesTrack = useRef<HTMLDivElement>(null);
  const city = searchParams.get("city") ?? "";
  const latitude = Number(searchParams.get("latitude"));
  const longitude = Number(searchParams.get("longitude"));
  const hasCoordinates = searchParams.has("latitude") && searchParams.has("longitude") && Number.isFinite(latitude) && Number.isFinite(longitude);

  useEffect(() => {
    let active = true;
    setFacilities([]);
    setFacilitiesHaveMore(false);
    setError("");
    getFacilities({ city: city || undefined, latitude: hasCoordinates ? latitude : undefined, longitude: hasCoordinates ? longitude : undefined, limit: 50 })
      .then((items) => {
        if (active) {
          setFacilities(items);
          setFacilitiesHaveMore(items.length === 50);
        }
      })
      .catch(() => {
        if (active) setError("Unable to load partner centers. Check that the API is running and try again.");
      });
    return () => {
      active = false;
    };
  }, [city, hasCoordinates, latitude, longitude]);

  function updateCarouselScrollState() {
    const track = facilitiesTrack.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 2);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
  }

  function scrollFacilities(direction: -1 | 1) {
    const track = facilitiesTrack.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(280, track.clientWidth * 0.8),
      behavior: "smooth",
    });
  }

  async function loadMoreFacilities() {
    setLoadingMoreFacilities(true);
    setError("");
    try {
      const items = await getFacilities({
        city: city || undefined,
        latitude: hasCoordinates ? latitude : undefined,
        longitude: hasCoordinates ? longitude : undefined,
        limit: 50,
        offset: facilities.length,
      });
      setFacilities((current) => [...current, ...items]);
      setFacilitiesHaveMore(items.length === 50);
    } catch {
      setError("Could not load more partner centers. Please try again.");
    } finally {
      setLoadingMoreFacilities(false);
    }
  }

  useEffect(() => {
    updateCarouselScrollState();
    const track = facilitiesTrack.current;
    if (!track) return;
    const observer = new ResizeObserver(updateCarouselScrollState);
    observer.observe(track);
    return () => observer.disconnect();
  }, [facilities.length]);

  function search(query: string) {
    navigate(buildSearchUrl(query, city, searchParams.toString()));
  }

  return <SiteLayout>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">CARE THAT BRINGS US TOGETHER</p>
        <h1>Your Health Partner — GetTogether</h1>
        <p>Discover trusted hospitals, doctors, and diagnostic services near you.</p>
        <form className="hero-search" onSubmit={(event) => { event.preventDefault(); search(String(new FormData(event.currentTarget).get("search") ?? "")); }}>
          <Search size={19} />
          <input name="search" aria-label="Search healthcare services" placeholder="Search for doctors, hospitals, diagnostics..." />
          <button aria-label="Search"><ArrowRight size={20} /></button>
        </form>
        <div className="trust-row"><span><ShieldCheck size={15} /> Trusted care partners</span><span><CalendarDays size={15} /> Easy appointments</span></div>
      </div>
      <div className="hero-art"><div className="art-circle"><HeartPulse size={92} /></div><div className="art-float float-one"><Stethoscope size={26} /></div><div className="art-float float-two"><ClipboardPlus size={25} /></div><div className="art-float float-three"><Activity size={25} /></div></div>
    </section>
    <main className="content">
      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">FIND THE RIGHT CARE</p><h2>Browse by Doctor Category</h2></div><Link className="text-button" to={addCurrentLocation("/doctors", searchParams.toString())}>View all <ChevronRight size={17} /></Link></div>
        <div className="category-grid">{specialties.map(({ icon: Icon, title, subtitle }) => <Link className="category-card" key={title} to={addCurrentLocation(`/doctors?search=${encodeURIComponent(title)}`, searchParams.toString())}><span className="category-icon"><Icon size={29} /></span><b>{subtitle}</b><span>{title}</span></Link>)}</div>
      </section>
      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">TESTS & IMAGING</p><h2>Diagnostics & Scans by Category</h2></div><Link className="text-button" to={addCurrentLocation("/diagnostics", searchParams.toString())}>View all <ChevronRight size={17} /></Link></div>
        <div className="category-grid">{diagnostics.map(({ icon: Icon, title }) => <Link className="category-card diagnostic-card" key={title} to={addCurrentLocation(`/diagnostics?search=${encodeURIComponent(title)}`, searchParams.toString())}><span className="category-icon"><Icon size={29} /></span><b>{title}</b><span>Explore services</span></Link>)}</div>
      </section>
      <section className="partner-section" id="hospitals">
        <div className="section-heading"><div><p className="eyebrow">HEALTHCARE AROUND YOU</p><h2>Partner Centers {city ? `in ${city}` : "Near You"}</h2></div><span className="partner-count">{facilities.length}{facilitiesHaveMore ? "+" : ""} {facilities.length === 1 ? "center" : "centers"}</span></div>
        {error && <p className="notice" role="alert">{error}</p>}
        {facilities.length > 0 && <div className="facility-carousel-wrap">
          <button type="button" className="carousel-arrow carousel-arrow-left" aria-label="Show previous centers" disabled={!canScrollLeft} onClick={() => scrollFacilities(-1)}><ArrowLeft size={20} /></button>
          <div className="facility-carousel" ref={facilitiesTrack} onScroll={updateCarouselScrollState} aria-label="Partner healthcare centers">
            {facilities.map((facility) => <FacilityCard facility={facility} key={facility.id} />)}
            {facilitiesHaveMore && <button className="carousel-load-more" type="button" disabled={loadingMoreFacilities} onClick={loadMoreFacilities}>{loadingMoreFacilities ? "Loading…" : "Load more centers"}</button>}
          </div>
          <button type="button" className="carousel-arrow carousel-arrow-right" aria-label="Show more centers" disabled={!canScrollRight} onClick={() => scrollFacilities(1)}><ArrowRight size={20} /></button>
        </div>}
        {!facilities.length && !error && <div className="empty-state"><ClipboardPlus size={30} /><b>No partner centers found yet</b><span>Centers will appear here when added by facility staff and approved.</span></div>}
        {facilities.length > 0 && <p className="directory-more"><Link to={addCurrentLocation("/hospitals", searchParams.toString())}>Browse all partner centers <ChevronRight size={17} /></Link></p>}
      </section>
      <section className="assistant-banner" id="assistant"><div className="assistant-icon"><HeartPulse size={29} /></div><div><p className="eyebrow">HERE TO HELP</p><h2>Not sure where to start?</h2><p>Our care navigator can help you explore services and navigate GetTogether.</p></div><Link to="/assistant" className="assistant-action">Ask the assistant <ArrowRight size={17} /></Link></section>
      <div id="about" className="about-note"><h2>Care is better together.</h2><p>Find trusted healthcare services and providers in one place.</p></div>
    </main>
  </SiteLayout>;
}
