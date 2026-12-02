import Link from "next/link";
import PageShell from "./components/layout/PageShell";

const SITE_URL = "https://www.stayguwahati.in";
const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://stayguwahati-backend.onrender.com"
).replace(/\/$/, "");

type Property = {
  _id?: string; id?: string; title?: string; name?: string;
  locality?: string; location?: string; area?: string; city?: string;
  images?: string[] | string; image?: string; pricePerNight?: number; price?: number;
  status?: string; isActive?: boolean; active?: boolean; isAvailable?: boolean;
};

async function getFeaturedProperties(): Promise<Property[]> {
  try {
    const response = await fetch(`${API}/api/homestays`, { next: { revalidate: 900 } });
    if (!response.ok) return [];
    const result = await response.json();
    const rows = Array.isArray(result) ? result :
      Array.isArray(result?.data) ? result.data :
      Array.isArray(result?.homestays) ? result.homestays :
      Array.isArray(result?.properties) ? result.properties :
      Array.isArray(result?.data?.homestays) ? result.data.homestays :
      Array.isArray(result?.data?.properties) ? result.data.properties : [];
    return rows.filter((p: Property) => {
      const status = String(p.status || "").toLowerCase();
      return p.isActive !== false && p.active !== false && p.isAvailable !== false &&
        !["pending", "rejected", "inactive", "disabled", "deleted", "draft"].includes(status);
    }).slice(0, 6);
  } catch (error) {
    console.error("Homepage homestays fetch failed", error);
    return [];
  }
}

const imageUrl = (value?: string) => !value ? "" :
  /^https?:\/\//i.test(value) ? value :
  `${API}${value.startsWith("/") ? "" : "/"}${value}`;

const neighbourhoods = [
  ["Uzan Bazar", "uzan-bazar"], ["Paltan Bazar", "paltan-bazar"],
  ["Ganeshguri", "ganeshguri"], ["Maligaon", "maligaon"],
  ["Chandmari", "chandmari"], ["Panjabari", "panjabari"], ["Six Mile", "six-mile"],
];

function PropertyCard({ property }: { property: Property }) {
  const id = property._id || property.id;
  if (!id) return null;
  const title = property.title || property.name || "Local homestay";
  const locality = property.locality || property.location || property.area || "Guwahati, Assam";
  const rawImage = Array.isArray(property.images) ? property.images[0] :
    property.images || property.image;
  const photo = typeof rawImage === "string" ? imageUrl(rawImage) : "";
  const price = Number(property.pricePerNight || property.price || 0);
  return (
    <Link href={`/properties/${encodeURIComponent(String(id))}`} className="sg-home-stay-card">
      <div className="sg-home-stay-photo">
        {photo ? <img src={photo} alt={`${title} in ${locality}`} loading="lazy" /> :
          <div className="sg-home-photo-placeholder"><span aria-hidden="true">⌂</span><small>StayGuwahati</small></div>}
        <span className="sg-home-photo-tag">Local stay</span>
      </div>
      <div className="sg-home-stay-info">
        <h3>{title}</h3>
        <p className="sg-home-stay-location"><span aria-hidden="true">⌖</span> {locality}</p>
        <div className="sg-home-stay-bottom">
          <strong>₹{price.toLocaleString("en-IN")} <small>/ night</small></strong>
          <span className="sg-home-view-link">View stay <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </Link>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: "StayGuwahati",
      description: "Discover homestays in Guwahati with local hosts.", publisher: { "@id": `${SITE_URL}/#organization` } },
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "StayGuwahati", url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon-180.png`, width: 180, height: 180 } },
  ],
};

export default async function Home() {
  const featured = await getFeaturedProperties();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageShell>
        <main className="sg-home-redesign">
          <section className="sg-home-hero">
            <div className="sg-home-hero-inner">
              <span className="sg-home-eyebrow">YOUR LOCAL STAY PLATFORM</span>
              <h1>Find your homestay<br /><span>in Guwahati.</span></h1>
              <p>Comfortable homes. Local hosts. A better way to explore the city.</p>
              <form className="sg-home-search" action="/explore" method="get">
                <label className="sg-home-search-field">
                  <span aria-hidden="true">⌖</span>
                  <input name="locality" placeholder="Search area or neighbourhood" aria-label="Search by area or neighbourhood" />
                </label>
                <button type="submit">Search stays <span aria-hidden="true">→</span></button>
              </form>
              <div className="sg-home-trustline"><span>✓ Local discovery</span><span>✓ Direct property details</span><span>✓ Guwahati focused</span></div>
            </div>
            <div className="sg-home-hero-orb sg-home-hero-orb-one" />
            <div className="sg-home-hero-orb sg-home-hero-orb-two" />
          </section>

          <section className="sg-home-featured" id="featured-stays">
            <div className="sg-home-section-heading">
              <div><span className="sg-home-section-kicker">STAY SOMEWHERE LOCAL</span>
                <h2>Featured homestays in Guwahati</h2>
                <p>Explore local homes and rooms in Guwahati, Assam.</p></div>
              <Link href="/explore" className="sg-home-see-all">View all stays <span aria-hidden="true">→</span></Link>
            </div>
            {featured.length ? <div className="sg-home-stay-grid">
              {featured.map((property) => <PropertyCard key={property._id || property.id || property.title} property={property} />)}
            </div> : <div className="sg-home-empty"><span aria-hidden="true">⌂</span><div>
              <strong>New homestays are on the way</strong><p>Explore current listings as local hosts join StayGuwahati.</p></div>
              <Link href="/explore">Explore stays →</Link></div>}
          </section>

          <section className="sg-home-neighbourhoods">
            <div className="sg-home-section-heading"><div><span className="sg-home-section-kicker">EXPLORE THE CITY</span>
              <h2>Find homestays by Guwahati neighbourhood</h2><p>Choose an area that fits your trip.</p></div></div>
            <div className="sg-home-neighbourhood-list">
              {neighbourhoods.map(([name, slug]) => <Link href={`/guwahati/${slug}`} key={slug}><span>{name}</span><span aria-hidden="true">↗</span></Link>)}
            </div>
          </section>

          <section className="sg-home-guide">
            <div><span className="sg-home-section-kicker">PLAN A BETTER STAY</span><h2>Discover Guwahati with a local perspective.</h2></div>
            <p>StayGuwahati brings local homestays and neighbourhood guides together in one place. Compare areas such as Uzan Bazar, Paltan Bazar, Ganeshguri, Maligaon, Chandmari, Panjabari and Six Mile, then explore the properties currently listed.</p>
            <div className="sg-home-guide-links"><Link href="/explore">Explore all stays</Link><Link href="/map">Explore the map</Link><Link href="/list-property">List your property</Link></div>
          </section>
          <nav className="sg-home-bottom-nav" aria-label="Quick navigation">
            <Link href="/" aria-current="page"><span aria-hidden="true">⌂</span><small>Home</small></Link>
            <Link href="/explore"><span aria-hidden="true">⌕</span><small>Explore</small></Link>
            <Link href="/wishlist"><span aria-hidden="true">♡</span><small>Wishlist</small></Link>
            <Link href="/dashboard"><span aria-hidden="true">▣</span><small>Bookings</small></Link>
            <Link href="/profile"><span aria-hidden="true">○</span><small>Account</small></Link>
          </nav>
        </main>
      </PageShell>
    </>
  );
}
