import type { Metadata } from "next";
import Link from "next/link";

const SITE_URL = "https://stayguwahati.in";
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://stayguwahati-backend.onrender.com"
).replace(/\/$/, "");

type Property = {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  locality?: string;
  location?: string;
  area?: string;
  city?: string;
  description?: string;
  images?: string[];
  image?: string;
  pricePerNight?: number;
  price?: number;
  rating?: number;
  reviewsCount?: number;
  guests?: number;
  bedrooms?: number;
  bathrooms?: number;
  isActive?: boolean;
  active?: boolean;
  isAvailable?: boolean;
  status?: string;
  updatedAt?: string;
  createdAt?: string;
};

type ApiResponse = Property[] | { data?: Property[] | { properties?: Property[]; homestays?: Property[] }; properties?: Property[]; homestays?: Property[] };

import { NEIGHBOURHOODS, getNeighbourhood } from "../data";
import type { Neighbourhood } from "../data";
import { getNearbyFood, googleMapsSearchUrl } from "../googlePlaces";

function isActiveProperty(property: Property) {
  if (property.isActive === false || property.active === false || property.isAvailable === false) return false;
  const status = String(property.status || "").toLowerCase();
  return !["pending", "rejected", "inactive", "disabled", "deleted", "draft"].includes(status);
}

function propertyLocalityValues(property: Property) {
  // Search every known locality field. Some older listings store the
  // neighbourhood in `location` or `area` while `locality` contains the city.
  return [property.locality, property.location, property.area, property.city]
    .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    .map((value) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ""));
}

function getProperties(result: ApiResponse): Property[] {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result.properties)) return result.properties;
  if (Array.isArray(result.homestays)) return result.homestays;
  if (Array.isArray(result.data)) return result.data;
  if (result.data && !Array.isArray(result.data)) {
    if (Array.isArray(result.data.properties)) return result.data.properties;
    if (Array.isArray(result.data.homestays)) return result.data.homestays;
  }
  return [];
}

async function getPropertiesForNeighbourhood(name: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/homestays`, {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const result = (await response.json()) as ApiResponse;
    const needle = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    return getProperties(result).filter((property) =>
      isActiveProperty(property) &&
      propertyLocalityValues(property).some((value) =>
        value.includes(needle) || needle.includes(value)
      )
    );
  } catch {
    return [];
  }
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  return NEIGHBOURHOODS.map(({ slug }) => ({ locality: slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locality: string }> }): Promise<Metadata> {
  const { locality } = await params;
  const neighbourhood = getNeighbourhood(locality);
  if (!neighbourhood) return { title: "Guwahati Neighbourhoods | StayGuwahati", robots: { index: false, follow: true } };

  const properties = await getPropertiesForNeighbourhood(neighbourhood.name);
  const countText = properties.length ? ` Browse ${properties.length} listed ${properties.length === 1 ? "stay" : "stays"} in the area.` : "";
  return {
    title: `Homestays in ${neighbourhood.name}, Guwahati | StayGuwahati`,
    description: `${neighbourhood.intro}${countText}`,
    alternates: { canonical: `${SITE_URL}/guwahati/${neighbourhood.slug}` },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/guwahati/${neighbourhood.slug}`,
      siteName: "StayGuwahati",
      title: `Homestays in ${neighbourhood.name}, Guwahati | StayGuwahati`,
      description: neighbourhood.intro,
      locale: "en_IN",
    },
    robots: properties.length ? { index: true, follow: true } : { index: false, follow: true },
  };
}

function Breadcrumbs({ neighbourhood }: { neighbourhood: Neighbourhood }) {
  const items = [
    { name: "Home", href: "/" },
    { name: "Guwahati", href: "/explore" },
    { name: neighbourhood.name, href: `/guwahati/${neighbourhood.slug}` },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: `${SITE_URL}${item.href}` })),
  };
  return <>
    <nav aria-label="Breadcrumb" style={{ fontSize: 13, marginBottom: 18 }}>
      {items.map((item, index) => <span key={item.href}>{index > 0 && " / "}<Link href={item.href}>{item.name}</Link></span>)}
    </nav>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
  </>;
}

export default async function NeighbourhoodPage({ params }: { params: Promise<{ locality: string }> }) {
  const { locality } = await params;
  const neighbourhood = getNeighbourhood(locality);
  if (!neighbourhood) return null;

  const properties = await getPropertiesForNeighbourhood(neighbourhood.name);
  const liveFood = await getNearbyFood(neighbourhood);
  const otherNeighbourhoods = NEIGHBOURHOODS.filter((item) => item.slug !== neighbourhood.slug).slice(0, 6);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: neighbourhood.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const PlaceCards = ({ items }: { items: { name: string; description: string }[] }) => (
    <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
      {items.map((item) => (
        <article key={item.name} className="sg-card" style={{ padding: "13px 15px" }}>
          <h3 style={{ fontSize: 15, lineHeight: 1.3, margin: "0 0 5px" }}>{item.name}</h3>
          <p className="sg-muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{item.description}</p>
        </article>
      ))}
    </div>
  );

  const compactDetailsStyle = {
    marginTop: 12,
    padding: "14px 16px",
    borderRadius: 16,
    background: "#ffffff",
    border: "1px solid rgba(20, 70, 60, 0.12)",
  } as const;

  return <main className="sg-container sg-page" style={{ paddingBottom: 32 }}>
    <Breadcrumbs neighbourhood={neighbourhood} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

    {/* Compact destination intro: accommodation appears immediately after this. */}
    <section className="sg-hero" style={{ padding: "18px 20px", borderRadius: 20 }}>
      <span className="sg-kicker">Guwahati neighbourhood guide</span>
      <h1 className="sg-title-sm" style={{ marginTop: 8, marginBottom: 8 }}>
        Homestays in {neighbourhood.name}, Guwahati
      </h1>
      <p className="sg-sub" style={{ maxWidth: 860, margin: 0, lineHeight: 1.5 }}>
        {neighbourhood.intro}
      </p>
      <details style={{ ...compactDetailsStyle, marginTop: 12 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, color: "#174b43", fontSize: 13 }}>
          Explore the neighbourhood
        </summary>
        <div style={{ paddingTop: 10 }}>
          <p className="sg-muted" style={{ margin: "0 0 8px", fontSize: 13 }}>
            <strong>Best for:</strong> {neighbourhood.bestFor}
          </p>
          <p className="sg-muted" style={{ margin: "0 0 10px", fontSize: 13 }}>
            <strong>Nearby:</strong> {neighbourhood.nearby}
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 13 }}>
            {neighbourhood.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </div>
      </details>
    </section>

    {/* Main conversion section: stays are the first major content visitors see. */}
    <section className="sg-section" id="stays" style={{ marginTop: 22 }}>
      <span className="sg-kicker">Available homestays</span>
      <h2 className="sg-title-sm" style={{ marginTop: 8, marginBottom: 4 }}>
        {properties.length
          ? `${properties.length} local ${properties.length === 1 ? "stay" : "stays"} to explore`
          : `Homestays in ${neighbourhood.name} coming soon`}
      </h2>
      {properties.length ? (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
          gap: 14,
          marginTop: 14,
        }}>
          {properties.map((property) => {
            const id = property._id || property.id;
            const propertyImage = property.images?.[0] || property.image;
            if (!id) return null;
            return (
              <Link href={`/properties/${id}`} key={String(id)} className="sg-card sg-property">
                <div className="sg-property-img">
                  {propertyImage ? (
                    <img
                      src={propertyImage}
                      alt={property.title || property.name || `Homestay in ${neighbourhood.name}`}
                      loading="lazy"
                    />
                  ) : null}
                </div>
                <div className="sg-property-body">
                  <span className="sg-kicker">Local stay</span>
                  <h3 className="sg-property-title" style={{ marginTop: 8 }}>
                    {property.title || property.name || "Homestay"}
                  </h3>
                  <p className="sg-muted" style={{ margin: "4px 0" }}>
                    {property.locality || property.location || neighbourhood.name}
                  </p>
                  <b>₹{Number(property.pricePerNight || property.price || 0).toLocaleString("en-IN")} / night</b>
                  {(property.guests || property.bedrooms) ? (
                    <p className="sg-muted" style={{ margin: "5px 0 0", fontSize: 12 }}>
                      {property.bedrooms ? `${property.bedrooms} bedroom${property.bedrooms === 1 ? "" : "s"}` : ""}
                      {property.bedrooms && property.guests ? " · " : ""}
                      {property.guests ? `Up to ${property.guests} guests` : ""}
                    </p>
                  ) : null}
                  <span style={{ display: "inline-block", marginTop: 10, fontWeight: 700, fontSize: 13 }}>
                    View homestay →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="sg-card sg-empty" style={{ marginTop: 14, padding: 16 }}>
          <p>We are onboarding stays in {neighbourhood.name}. Explore all current Guwahati stays while more local hosts join.</p>
          <Link href="/explore" style={{ fontWeight: 700 }}>Explore all stays →</Link>
        </div>
      )}
    </section>

    {/* Keep live local discovery useful without making six large cards dominate mobile. */}
    <section className="sg-section" id="food" style={{ marginTop: 26 }}>
      <span className="sg-kicker">Eat & drink</span>
      <h2 className="sg-title-sm" style={{ marginTop: 8 }}>Food near {neighbourhood.name}</h2>
      <p className="sg-muted" style={{ marginTop: 6, fontSize: 13 }}>
        Nearby cafés and restaurants, with live Google Maps information where available.
      </p>
      {liveFood.length ? (
        <>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
            gap: 10,
            marginTop: 12,
          }}>
            {liveFood.slice(0, 3).map((place, index) => {
              const name = place.displayName?.text || "Local café or restaurant";
              const address = place.shortFormattedAddress || place.formattedAddress;
              return (
                <article key={place.id || `${name}-${index}`} className="sg-card" style={{ padding: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                    <h3 style={{ fontSize: 14, lineHeight: 1.3, margin: 0 }}>{name}</h3>
                    {typeof place.rating === "number" && (
                      <span aria-label={`Google rating ${place.rating} out of 5`} style={{ fontWeight: 700, whiteSpace: "nowrap", fontSize: 12 }}>
                        ★ {place.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  {address && <p className="sg-muted" style={{ margin: "6px 0", fontSize: 12 }}>{address}</p>}
                  <a href={googleMapsSearchUrl(place)} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, fontSize: 12 }}>
                    View on Google Maps →
                  </a>
                </article>
              );
            })}
          </div>
          {liveFood.length > 3 && (
            <details style={compactDetailsStyle}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "#174b43", fontSize: 13 }}>
                Show {Math.min(liveFood.length - 3, 7)} more nearby places
              </summary>
              <div style={{ display: "grid", gap: 10, paddingTop: 12 }}>
                {liveFood.slice(3, 10).map((place, index) => {
                  const name = place.displayName?.text || "Local café or restaurant";
                  const address = place.shortFormattedAddress || place.formattedAddress;
                  return (
                    <article key={place.id || `${name}-more-${index}`}>
                      <strong style={{ fontSize: 13 }}>{name}</strong>
                      {typeof place.rating === "number" && <span style={{ marginLeft: 8, fontSize: 12 }}>★ {place.rating.toFixed(1)}</span>}
                      {address && <p className="sg-muted" style={{ margin: "3px 0", fontSize: 12 }}>{address}</p>}
                      <a href={googleMapsSearchUrl(place)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 700 }}>View on Google Maps →</a>
                    </article>
                  );
                })}
              </div>
            </details>
          )}
        </>
      ) : (
        <div className="sg-card sg-empty" style={{ marginTop: 12, padding: 15 }}>
          {process.env.GOOGLE_MAPS_API_KEY
            ? <p>Google Places did not return food listings for this search area. Try Google Maps for a wider search around {neighbourhood.name}.</p>
            : <>
                <p>Live Google Places results are not configured yet. Configure the Render Places proxy and the matching <code>STAYGUWAHATI_PLACES_PROXY_SECRET</code> environment variables to populate this section automatically.</p>
                <p className="sg-muted" style={{ marginBottom: 0 }}>The page can still be used normally while the Places API is being configured.</p>
              </>}
        </div>
      )}
      <p className="sg-muted" style={{ marginTop: 10, fontSize: 11 }}>
        Google Maps data and ratings are provided by Google Maps. Listings and ratings can change; confirm details directly before visiting.
      </p>
    </section>

    {/* Supporting SEO/local information stays available, but starts collapsed to reduce mobile scrolling. */}
    <section className="sg-section" style={{ marginTop: 18 }}>
      <details id="hospitals" style={compactDetailsStyle}>
        <summary style={{ cursor: "pointer", fontWeight: 750, color: "#174b43" }}>
          Hospitals & healthcare nearby
        </summary>
        <PlaceCards items={neighbourhood.hospitals} />
        <p className="sg-muted" style={{ marginTop: 10, fontSize: 12 }}>
          For urgent medical needs, confirm the facility, department and current opening information directly before travelling.
        </p>
      </details>

      <details id="attractions" style={compactDetailsStyle}>
        <summary style={{ cursor: "pointer", fontWeight: 750, color: "#174b43" }}>
          Tourist attractions near {neighbourhood.name}
        </summary>
        <PlaceCards items={neighbourhood.attractions} />
      </details>

      <details id="shopping" style={compactDetailsStyle}>
        <summary style={{ cursor: "pointer", fontWeight: 750, color: "#174b43" }}>
          Shopping & local markets
        </summary>
        <PlaceCards items={neighbourhood.shopping} />
      </details>

      <details id="transport" style={compactDetailsStyle}>
        <summary style={{ cursor: "pointer", fontWeight: 750, color: "#174b43" }}>
          Transport & connectivity
        </summary>
        <PlaceCards items={neighbourhood.transport} />
      </details>
    </section>

    <section className="sg-section" style={{ marginTop: 22 }}>
      <span className="sg-kicker">Explore more</span>
      <h2 className="sg-title-sm" style={{ marginTop: 8 }}>Nearby Guwahati neighbourhoods</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {otherNeighbourhoods.map((item) => (
          <Link
            href={`/guwahati/${item.slug}`}
            key={item.slug}
            className="sg-card"
            style={{ padding: "9px 13px", fontSize: 13, fontWeight: 700 }}
          >
            {item.name} →
          </Link>
        ))}
      </div>
    </section>

    <section className="sg-section" id="faqs" style={{ marginTop: 22 }}>
      <span className="sg-kicker">Plan your stay</span>
      <h2 className="sg-title-sm" style={{ marginTop: 8 }}>FAQs about {neighbourhood.name}</h2>
      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
        {neighbourhood.faqs.map((faq) => (
          <details key={faq.question} className="sg-card" style={{ padding: "13px 15px" }}>
            <summary style={{ fontWeight: 750, cursor: "pointer", fontSize: 14 }}>{faq.question}</summary>
            <p className="sg-muted" style={{ margin: "9px 0 0", fontSize: 13, lineHeight: 1.55 }}>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  </main>;
}
