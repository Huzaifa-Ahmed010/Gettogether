import { describe, expect, it } from "vitest";
import { addCurrentLocation, buildDirectionsUrl, buildSearchUrl } from "../src/utils/location";

describe("location-aware discovery", () => {
  it("keeps the detected coordinates when searching or navigating to a directory", () => {
    const currentSearch = "?latitude=28.6139&longitude=77.2090";

    expect(buildSearchUrl("cardiology", "", currentSearch))
      .toBe("/search?search=cardiology&latitude=28.6139&longitude=77.2090");
    expect(addCurrentLocation("/doctors?search=cardiology", currentSearch))
      .toBe("/doctors?search=cardiology&latitude=28.6139&longitude=77.2090");
  });

  it("uses a manually selected city instead of the detected coordinates", () => {
    expect(buildSearchUrl("  ", "Noida", "?latitude=28.6139&longitude=77.2090"))
      .toBe("/search?city=Noida");
  });

  it("routes to the facility address rather than potentially incorrect saved coordinates", () => {
    const url = new URL(buildDirectionsUrl({
      name: "Hayat Hospital",
      address: "Naya Bazar, Noorpur-Nehatour Road",
      city: "Nehtaur, Uttar Pradesh",
      latitude: 0,
      longitude: 0,
    }));

    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("destination"))
      .toBe("Hayat Hospital, Naya Bazar, Noorpur-Nehatour Road, Nehtaur, Uttar Pradesh");
  });
});
