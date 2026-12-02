import { NEIGHBOURHOODS } from "./guwahati/data";
import type { MetadataRoute } from "next";

const SITE_URL = "https://www.stayguwahati.in";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://stayguwahati-backend.onrender.com"
).replace(/\/$/, "");

type Property = {
  _id?: string;
  id?: string;
  slug?: string;
  title?: string;
  name?: string;
  locality?: string;
  location?: string;
  area?: string;
  status?: string;
  isAvailable?: boolean;
  isActive?: boolean;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type ApiResponse =
  | Property[]
  | {
      data?: Property[] | { properties?: Property[]; homestays?: Property[] };
      homestays?: Property[];
      properties?: Property[];
    };

async function getProperties(): Promise<Property[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/homestays`, {
      next: {
        revalidate: 3600,
      },
    });

    if (!response.ok) {
      console.error(
        `Sitemap: backend returned ${response.status}`
      );
      return [];
    }

    const result: ApiResponse = await response.json();

    // API returns an array directly
    if (Array.isArray(result)) {
      return result;
    }

    // { homestays: [...] }
    if (Array.isArray(result.homestays)) {
      return result.homestays;
    }

    // { properties: [...] }
    if (Array.isArray(result.properties)) {
      return result.properties;
    }

    // { data: [...] }
    if (Array.isArray(result.data)) {
      return result.data;
    }

    // { data: { properties: [...] } }
    if (result.data && !Array.isArray(result.data)) {
      if (Array.isArray(result.data.properties)) {
        return result.data.properties;
      }

      if (Array.isArray(result.data.homestays)) {
        return result.data.homestays;
      }
    }

    return [];
  } catch (error) {
    console.error(
      "Sitemap: failed to fetch properties",
      error
    );

    return [];
  }
}

function getPropertyId(property: Property): string | null {
  const id = property._id || property.id;

  if (!id) {
    return null;
  }

  return String(id);
}

function normalizeLocality(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function isActiveProperty(property: Property): boolean {
  // Explicitly inactive properties should not be indexed.
  if (property.isActive === false) {
    return false;
  }

  if (property.active === false) {
    return false;
  }

  if (property.isAvailable === false) {
    return false;
  }

  // Exclude properties that are clearly not public.
  if (property.status) {
    const status = property.status.toLowerCase();

    if (
      status === "pending" ||
      status === "rejected" ||
      status === "inactive" ||
      status === "disabled" ||
      status === "deleted" ||
      status === "draft"
    ) {
      return false;
    }
  }

  return true;
}

function getLastModified(property: Property): Date {
  const value =
    property.updatedAt ||
    property.createdAt;

  if (value) {
    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getProperties();

  /*
   * Static pages
   */
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },

    {
      url: `${SITE_URL}/explore`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },

    {
      url: `${SITE_URL}/refer-a-host`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },

    {
      url: `${SITE_URL}/support`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },

    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  /*
   * Neighbourhood landing pages
   * Only include a neighbourhood when it currently has at least one
   * active public property, so empty SEO pages are not submitted.
   */
  const neighbourhoodPages: MetadataRoute.Sitemap = NEIGHBOURHOODS
    .filter((neighbourhood) => {
      const needle = normalizeLocality(neighbourhood.name);
      return properties.some((property) => {
        if (!isActiveProperty(property)) return false;
        const locality = normalizeLocality(String(property.locality || property.location || property.area || ""));
        return Boolean(locality && (locality === needle || locality.includes(needle) || needle.includes(locality)));
      });
    })
    .map((neighbourhood) => ({
      url: `${SITE_URL}/guwahati/${neighbourhood.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  /*
   * Dynamic property pages
   *
   * IMPORTANT:
   * Your homepage currently uses:
   *
   * /properties/[id]
   *
   * Therefore the sitemap uses the same route.
   */
  const propertyPages: MetadataRoute.Sitemap = [];

  for (const property of properties) {
    if (!isActiveProperty(property)) {
      continue;
    }

    const propertyId = getPropertyId(property);

    if (!propertyId) {
      continue;
    }

    propertyPages.push({
      url: `${SITE_URL}/properties/${encodeURIComponent(
        propertyId
      )}`,
      lastModified: getLastModified(property),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return [
    ...staticPages,
    ...neighbourhoodPages,
    ...propertyPages,
  ];
}