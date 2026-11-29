export type Category = "all" | "apartment" | "house" | "penthouse" | "studio";

export type Property = {
  slug: string;
  title: string;
  category: Exclude<Category, "all">;
  neighborhood: string;
  rent: number; // BDT per month
  beds: number;
  baths: number;
  sqft: number;
  lat: number;
  lng: number;
  images: string[];
  summary: string;
  features: string[];
  available: string;
};

export type Neighborhood = {
  slug: string;
  name: string;
  tagline: string;
  image: string;
  lat: number;
  lng: number;
  intro: string;
  goodFor: string[];
  gettingAround: string;
  dailyLife: string;
};

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const categories: { id: Category; label: string }[] = [
  { id: "all", label: "All homes" },
  { id: "apartment", label: "Apartments" },
  { id: "house", label: "Houses" },
  { id: "penthouse", label: "Penthouses" },
  { id: "studio", label: "Studios" },
];

export const neighborhoods: Neighborhood[] = [
  {
    slug: "gulshan",
    name: "Gulshan",
    tagline: "Lake-edge calm behind the embassy row.",
    image: img("1600607687939-ce8a6c25118c"),
    lat: 23.7925,
    lng: 90.4078,
    intro: "Gulshan is Dhaka's most international address: embassies, corporate offices and the city's busiest café and restaurant strip, wrapped around Gulshan Lake. Flats here are newer, taller and better serviced than almost anywhere else in the city.",
    goodFor: ["Working near Gulshan 1 or 2 offices", "Lake walks and green space", "Restaurants and cafés on foot", "Newer buildings with full backup power"],
    gettingAround: "Gulshan 1 and Gulshan 2 circles are the hubs, linked by Gulshan Avenue. Banani and the Tejgaon office district are next door. Rush hour on the avenues is slow, so living close to work matters more than distance on a map.",
    dailyLife: "Supermarkets, pharmacies, gyms and international schools are within a short rickshaw ride. Expect higher service charges, which usually cover lifts, security and generator backup.",
  },
  {
    slug: "dhanmondi",
    name: "Dhanmondi",
    tagline: "Old trees, a long lake, and the city's best bookshops.",
    image: img("1522708323590-d24dbb6b0267"),
    lat: 23.7465,
    lng: 90.376,
    intro: "Dhanmondi is one of Dhaka's original planned residential areas, built around a long lake with shaded walking paths and Rabindra Sarobar's open-air stage. It mixes older family houses with mid-rise apartment blocks, and rents are gentler than in Gulshan.",
    goodFor: ["Families near well-known schools", "Students and young professionals", "Evening walks around the lake", "More space for the rent"],
    gettingAround: "Satmasjid Road and Mirpur Road run along the edges, with easy reach of New Market, Science Lab and the university area. Roads are numbered, which makes finding an address easier than most of the city.",
    dailyLife: "Bookshops, coaching centres, hospitals and food streets are close by. Older buildings may not have lifts or full generator backup, so check before you book a tour.",
  },
  {
    slug: "baridhara",
    name: "Baridhara",
    tagline: "Wide avenues and quiet diplomatic gardens.",
    image: img("1613490493576-7fde63acd811"),
    lat: 23.8007,
    lng: 90.421,
    intro: "Baridhara is home to the diplomatic enclave: low-rise houses behind garden walls, wide tree-lined roads and very little through traffic. It's where to look for a whole house with a lawn rather than a flat.",
    goodFor: ["Large households and long leases", "Quiet streets and security", "Private gardens", "Diplomatic and NGO staff"],
    gettingAround: "Baridhara sits beside Gulshan 2, with Progoti Sarani along its eastern edge. The enclave's internal roads are calm, and the airport road is a straightforward drive north.",
    dailyLife: "Shops and restaurants are mostly in neighbouring Gulshan 2. Houses here often include staff quarters and parking for several cars, with rents to match.",
  },
  {
    slug: "uttara",
    name: "Uttara",
    tagline: "Planned sectors, airport minutes away.",
    image: img("1600585154340-be6161a56a0c"),
    lat: 23.8759,
    lng: 90.3795,
    intro: "Uttara is a planned model town in the north of the city, laid out in numbered sectors with their own parks, markets and lakes. It's newer, greener and better value than central Dhaka, and the metro rail starts here.",
    goodFor: ["Frequent flyers near the airport", "Metro commuters heading south", "Families wanting parks and space", "Better value per square foot"],
    gettingAround: "The metro line starts at Uttara North and runs south towards the city centre, and Hazrat Shahjalal International Airport is right next door. Sectors are numbered, so addresses are easy to find.",
    dailyLife: "Each sector has its own market, mosques and schools. Sector 3, 4 and 7 have the most established shops and restaurants, while the newer sectors are quieter.",
  },
];

export const getNeighborhood = (slug: string) => neighborhoods.find((n) => n.slug === slug);
export const homesIn = (name: string) => properties.filter((p) => p.neighborhood === name);

export const properties: Property[] = [
  {
    slug: "lakeview-gulshan-residence",
    title: "Lakeview Residence",
    category: "apartment",
    neighborhood: "Gulshan",
    rent: 185000,
    beds: 3,
    baths: 3,
    sqft: 2450,
    lat: 23.7952,
    lng: 90.4142,
    images: [img("1600210492486-724fe5c67fb0"), img("1484154218962-a197022b5858"), img("1505691938895-1758d7feb511")],
    summary: "Floor-to-ceiling glazing over Gulshan Lake, oak floors throughout, and a kitchen built around a single stone island.",
    features: ["Lake view", "Generator backup", "Two parking bays", "Rooftop pool", "24h concierge"],
    available: "2026-12-01",
  },
  {
    slug: "baridhara-garden-house",
    title: "The Garden House",
    category: "house",
    neighborhood: "Baridhara",
    rent: 420000,
    beds: 5,
    baths: 5,
    sqft: 5200,
    lat: 23.8031,
    lng: 90.4235,
    images: [img("1600596542815-ffad4c1539a9"), img("1600566753190-17f0baa2a6c3"), img("1600047509807-ba8f99d2cdde")],
    summary: "A two-storey brick and concrete house set back behind a mature mango garden, with a double-height living room.",
    features: ["Private garden", "Staff quarters", "Solar array", "Home office", "Gated drive"],
    available: "2027-01-15",
  },
  {
    slug: "banani-sky-penthouse",
    title: "Banani Sky Penthouse",
    category: "penthouse",
    neighborhood: "Gulshan",
    rent: 360000,
    beds: 4,
    baths: 4,
    sqft: 4100,
    lat: 23.7937,
    lng: 90.4026,
    images: [img("1600607687939-ce8a6c25118c"), img("1616594039964-ae9021a400a0"), img("1617806118233-18e1de247200")],
    summary: "Top two floors with a wraparound terrace, a private lift lobby, and sunset views across the Banani skyline.",
    features: ["Wraparound terrace", "Private lift", "Wine room", "Smart lighting", "Gym access"],
    available: "2026-11-30",
  },
  {
    slug: "dhanmondi-lake-studio",
    title: "Lakeside Studio",
    category: "studio",
    neighborhood: "Dhanmondi",
    rent: 48000,
    beds: 1,
    baths: 1,
    sqft: 620,
    lat: 23.7448,
    lng: 90.3735,
    images: [img("1502672260266-1c1ef2d93688"), img("1595526114035-0d45ed16cfbf"), img("1556909114-f6e7ad7d3136")],
    summary: "A compact, sunlit studio steps from Rabindra Sarobar, with built-in joinery and a reading nook by the window.",
    features: ["Furnished", "Lake walk", "Fibre internet", "Lift", "Pet friendly"],
    available: "2026-11-20",
  },
  {
    slug: "dhanmondi-courtyard-flat",
    title: "Courtyard Flat",
    category: "apartment",
    neighborhood: "Dhanmondi",
    rent: 92000,
    beds: 3,
    baths: 2,
    sqft: 1850,
    lat: 23.7502,
    lng: 90.3791,
    images: [img("1522708323590-d24dbb6b0267"), img("1493809842364-78817add7ffb"), img("1631049307264-da0ec9d70304")],
    summary: "A third-floor flat wrapped around a planted courtyard, with cross-ventilation in every room and terrazzo floors.",
    features: ["Courtyard", "Cross-ventilation", "Generator backup", "One parking bay"],
    available: "2026-12-10",
  },
  {
    slug: "uttara-sector-7-villa",
    title: "Sector 7 Villa",
    category: "house",
    neighborhood: "Uttara",
    rent: 210000,
    beds: 4,
    baths: 4,
    sqft: 3600,
    lat: 23.8738,
    lng: 90.3992,
    images: [img("1600585154340-be6161a56a0c"), img("1586023492125-27b2c045efd7"), img("1552321554-5fefe8c9ef14")],
    summary: "A modern villa with a lap pool and shaded veranda, twelve minutes from the airport on a quiet residential road.",
    features: ["Lap pool", "Veranda", "Two-car garage", "Guest suite", "Solar water"],
    available: "2027-02-01",
  },
  {
    slug: "gulshan-north-loft",
    title: "North Avenue Apartment",
    category: "apartment",
    neighborhood: "Gulshan",
    rent: 135000,
    beds: 2,
    baths: 2,
    sqft: 1650,
    lat: 23.7991,
    lng: 90.4118,
    images: [img("1560448204-e02f11c3d0e2"), img("1618221195710-dd6b41faaea6"), img("1560185007-cde436f6a4d0")],
    summary: "A calm two-bedroom on Gulshan North Avenue with limewashed walls, a deep balcony, and walk-to-café convenience.",
    features: ["Balcony", "Furnished option", "Generator backup", "Gym", "Lift"],
    available: "2026-12-05",
  },
  {
    slug: "uttara-garden-studio",
    title: "Garden Studio",
    category: "studio",
    neighborhood: "Uttara",
    rent: 38000,
    beds: 1,
    baths: 1,
    sqft: 540,
    lat: 23.8691,
    lng: 90.3893,
    images: [img("1560185893-a55cbc8c57e8"), img("1600566753086-00f18fb6b3ea"), img("1600573472550-8090b5e0745e")],
    summary: "Ground-floor studio opening onto a shared garden, ideal for a first place of your own near the metro.",
    features: ["Garden access", "Near metro", "Fibre internet", "Furnished"],
    available: "2026-11-25",
  },
  {
    slug: "baridhara-diplomatic-house",
    title: "Diplomatic Row House",
    category: "house",
    neighborhood: "Baridhara",
    rent: 480000,
    beds: 6,
    baths: 6,
    sqft: 6400,
    lat: 23.7984,
    lng: 90.4191,
    images: [img("1613490493576-7fde63acd811"), img("1600607687939-ce8a6c25118c"), img("1484154218962-a197022b5858")],
    summary: "A walled residence on the diplomatic row with a reception hall, landscaped lawn, and separate guest wing.",
    features: ["Reception hall", "Lawn", "Guest wing", "Security post", "Four-car parking"],
    available: "2027-03-01",
  },
];

export const featured = properties.slice(0, 8); // lead card takes 2 of 9 slots in the 3-col grid

export const getProperty = (slug: string) => properties.find((p) => p.slug === slug);

export type Filters = { q: string; category: Category; beds: number };

export function filterProperties(list: Property[], { q, category, beds }: Filters) {
  const needle = q.trim().toLowerCase();
  return list.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      p.beds >= beds &&
      (!needle || `${p.title} ${p.neighborhood} ${p.category}`.toLowerCase().includes(needle)),
  );
}

export function computeYield(value: number, monthlyRent: number, costsPct: number, vacancyPct: number) {
  const gross = monthlyRent * 12;
  const net = gross * (1 - vacancyPct / 100) * (1 - costsPct / 100);
  return {
    grossYield: value > 0 ? (gross / value) * 100 : 0,
    netYield: value > 0 ? (net / value) * 100 : 0,
    monthlyNet: net / 12,
  };
}

export const bdt = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;
