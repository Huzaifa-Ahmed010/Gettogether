type FacilityDestination = {
  name: string;
  address: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
};

function copyCurrentLocation(params: URLSearchParams, currentSearch: string) {
  const current = new URLSearchParams(currentSearch);
  const city = current.get("city");
  if (city) {
    params.set("city", city);
  } else if (current.has("latitude") && current.has("longitude")) {
    params.set("latitude", current.get("latitude") ?? "");
    params.set("longitude", current.get("longitude") ?? "");
  }
}

export function buildSearchUrl(search: string, city: string, currentSearch: string) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (city.trim()) params.set("city", city.trim());
  else copyCurrentLocation(params, currentSearch);
  const query = params.toString();
  return `/search${query ? `?${query}` : ""}`;
}

export function addCurrentLocation(path: string, currentSearch: string) {
  const [pathname, query = ""] = path.split("?", 2);
  const params = new URLSearchParams(query);
  const hasCoordinates = params.has("latitude") && params.has("longitude");
  if (!params.has("city") && !hasCoordinates) {
    copyCurrentLocation(params, currentSearch);
  }
  const search = params.toString();
  return `${pathname}${search ? `?${search}` : ""}`;
}

export function buildDirectionsUrl(facility: FacilityDestination) {
  const destination = [facility.name, facility.address, facility.city]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  const params = new URLSearchParams({ api: "1", destination });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
