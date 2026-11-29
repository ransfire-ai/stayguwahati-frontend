"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import PageShell from "./components/layout/PageShell";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://stayguwahati-backend.onrender.com"
).replace(/\/$/, "");

const imageUrl = (value: any) =>
  !value
    ? ""
    : /^https?:\/\//.test(value)
      ? value
      : `${API}${String(value).startsWith("/") ? "" : "/"}${value}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://stayguwahati.in/#website",
      url: "https://stayguwahati.in/",
      name: "StayGuwahati",
      description: "Discover homestays in Guwahati with local hosts.",
      publisher: { "@id": "https://stayguwahati.in/#organization" },
    },
    {
      "@type": "Organization",
      "@id": "https://stayguwahati.in/#organization",
      name: "StayGuwahati",
      url: "https://stayguwahati.in/",
      logo: {
        "@type": "ImageObject",
        url: "https://stayguwahati.in/favicon-180.png",
        width: 180,
        height: 180,
      },
    },
  ],
};

const neighbourhoods = [
  ["Uzan Bazar", "uzan-bazar"],
  ["Paltan Bazar", "paltan-bazar"],
  ["Ganeshguri", "ganeshguri"],
  ["Maligaon", "maligaon"],
  ["Chandmari", "chandmari"],
  ["Panjabari", "panjabari"],
  ["Six Mile", "six-mile"],
];

function PropertyCard({ property }: { property: any }) {
  const id = property._id || property.id;
  const title = property.title || property.name || "Local homestay";
  const locality =
    property.locality || property.location || property.area || "Guwahati, Assam";
  const firstImage = Array.isArray(property.images)
    ? property.images[0]
    : property.images || property.image;
  const price = Number(property.pricePerNight || property.price || 0);

  return (
    <Link href={`/properties/${id}`} className="sg-home-stay-card">
      <div className="sg-home-stay-photo">
        {firstImage ? (
          <img src={imageUrl(firstImage)} alt={title} loading="lazy" />
        ) : (
          <div className="sg-home-photo-placeholder">
            <span aria-hidden="true">⌂</span>
            <small>StayGuwahati</small>
          </div>
        )}
        <span className="sg-home-photo-tag">Local stay</span>
      </div>
      <div className="sg-home-stay-info">
        <h3>{title}</h3>
        <p className="sg-home-stay-location">
          <span aria-hidden="true">⌖</span> {locality}
        </p>
        <div className="sg-home-stay-bottom">
          <strong>
            ₹{price.toLocaleString("en-IN")} <small>/ night</small>
          </strong>
          <span className="sg-home-view-link">View stay <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/homestays`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load homestays");
        return response.json();
      })
      .then((result) => {
        const properties = Array.isArray(result)
          ? result
          : result?.data || result?.homestays || [];
        if (!cancelled) setItems(Array.isArray(properties) ? properties : []);
      })
      .catch((error) => console.error("Homepage homestays:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = useMemo(() => items.slice(0, 6), [items]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = location.trim();
    window.location.href = value
      ? `/explore?locality=${encodeURIComponent(value)}`
      : "/explore";
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageShell>
        <main className="sg-home-redesign">
          {/* Compact search-led hero: stays remain the first priority. */}
          <section className="sg-home-hero">
            <div className="sg-home-hero-inner">
              <span className="sg-home-eyebrow">YOUR LOCAL STAY PLATFORM</span>
              <h1>Find your homestay<br /><span>in Guwahati.</span></h1>
              <p>Comfortable homes. Local hosts. A better way to explore the city.</p>
              <form className="sg-home-search" onSubmit={handleSearch}>
                <label className="sg-home-search-field">
                  <span aria-hidden="true">⌖</span>
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Search area or neighbourhood"
                    aria-label="Search by area or neighbourhood"
                  />
                </label>
                <button type="submit">Search stays <span aria-hidden="true">→</span></button>
              </form>
              <div className="sg-home-trustline">
                <span>✓ Local discovery</span>
                <span>✓ Direct property details</span>
                <span>✓ Guwahati focused</span>
              </div>
            </div>
            <div className="sg-home-hero-orb sg-home-hero-orb-one" />
            <div className="sg-home-hero-orb sg-home-hero-orb-two" />
          </section>

          {/* Featured homestays now appear immediately after the search. */}
          <section className="sg-home-featured" id="featured-stays">
            <div className="sg-home-section-heading">
              <div>
                <span className="sg-home-section-kicker">STAY SOMEWHERE LOCAL</span>
                <h2>Featured homestays</h2>
                <p>Explore places to stay across Guwahati.</p>
              </div>
              <Link href="/explore" className="sg-home-see-all">
                View all stays <span aria-hidden="true">→</span>
              </Link>
            </div>

            {loading ? (
              <div className="sg-home-stay-grid" aria-label="Loading homestays">
                {[1, 2].map((item) => (
                  <div className="sg-home-skeleton" key={item}>
                    <div />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            ) : featured.length ? (
              <div className="sg-home-stay-grid">
                {featured.map((property) => (
                  <PropertyCard
                    key={property._id || property.id || property.title}
                    property={property}
                  />
                ))}
              </div>
            ) : (
              <div className="sg-home-empty">
                <span aria-hidden="true">⌂</span>
                <div>
                  <strong>New homestays are on the way</strong>
                  <p>Browse the explore page to see the latest listings as they become available.</p>
                </div>
                <Link href="/explore">Explore stays →</Link>
              </div>
            )}
          </section>

          {/* Secondary discovery content moved below the listings. */}
          <section className="sg-home-neighbourhoods">
            <div className="sg-home-section-heading">
              <div>
                <span className="sg-home-section-kicker">EXPLORE THE CITY</span>
                <h2>Choose your side of Guwahati</h2>
                <p>Find a neighbourhood that fits your trip.</p>
              </div>
            </div>
            <div className="sg-home-neighbourhood-list">
              {neighbourhoods.map(([name, slug]) => (
                <Link href={`/guwahati/${slug}`} key={slug}>
                  <span>{name}</span><span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="sg-home-guide">
            <div>
              <span className="sg-home-section-kicker">PLAN A BETTER STAY</span>
              <h2>Discover Guwahati with a local perspective.</h2>
            </div>
            <p>
              StayGuwahati brings local homestays and neighbourhood guides
              together in one place. Compare areas such as Uzan Bazar, Paltan
              Bazar, Ganeshguri, Maligaon, Chandmari, Panjabari and Six Mile,
              then explore the individual properties currently listed.
            </p>
            <div className="sg-home-guide-links">
              <Link href="/explore">Explore all stays</Link>
              <Link href="/map">Explore the map</Link>
              <Link href="/list-property">List your property</Link>
            </div>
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
