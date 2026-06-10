export interface MockVenue {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  category: string;
  price_per_hour: number;
  currency: string;
  capacity: number;
  rating: number;
  reviews: number;
  thumbnail_url: string;
  is_featured: boolean;
  lat?: number;
  lng?: number;
}

export interface MockCategory {
  id: string;
  name: string;
  emoji: string;
  slug: string;
}

export interface MockCity {
  name: string;
  country: string;
  venue_count: number;
  image_url: string;
}

export const mockCategories: MockCategory[] = [
  { id: "1", name: "Conference Rooms", emoji: "🏢", slug: "conference" },
  { id: "2", name: "Wedding Venues",   emoji: "💍", slug: "wedding" },
  { id: "3", name: "Outdoor Spaces",   emoji: "🌿", slug: "outdoor" },
  { id: "4", name: "Photo Studios",    emoji: "📸", slug: "studio" },
  { id: "5", name: "Auditoriums",      emoji: "🎭", slug: "auditorium" },
  { id: "6", name: "Rooftop Venues",   emoji: "🌆", slug: "rooftop" },
  { id: "7", name: "Private Dining",   emoji: "🍽️", slug: "dining" },
  { id: "8", name: "Co-working",       emoji: "💻", slug: "coworking" },
  { id: "9", name: "Training Rooms",   emoji: "📚", slug: "training" },
  { id: "10", name: "Event Halls",     emoji: "🎪", slug: "event-hall" },
];

export const mockVenues: MockVenue[] = [
  {
    id: "1",
    name: "The Grand Ballroom",
    slug: "the-grand-ballroom",
    city: "Accra",
    country: "Ghana",
    category: "Wedding Venues",
    price_per_hour: 2500,
    currency: "GHS",
    capacity: 500,
    rating: 4.9,
    reviews: 128,
    thumbnail_url:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    is_featured: true,
    lat: 5.603,
    lng: -0.187,
  },
  {
    id: "2",
    name: "Skyline Conference Centre",
    slug: "skyline-conference-centre",
    city: "Lagos",
    country: "Nigeria",
    category: "Conference Rooms",
    price_per_hour: 1800,
    currency: "NGN",
    capacity: 120,
    rating: 4.8,
    reviews: 94,
    thumbnail_url:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    is_featured: true,
    lat: 6.524,
    lng: 3.379,
  },
  {
    id: "3",
    name: "The Courtyard",
    slug: "the-courtyard",
    city: "Nairobi",
    country: "Kenya",
    category: "Outdoor Spaces",
    price_per_hour: 3200,
    currency: "KES",
    capacity: 300,
    rating: 4.7,
    reviews: 61,
    thumbnail_url:
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80",
    is_featured: true,
    lat: -1.292,
    lng: 36.822,
  },
  {
    id: "4",
    name: "Lumière Studio",
    slug: "lumiere-studio",
    city: "Cape Town",
    country: "South Africa",
    category: "Photo Studios",
    price_per_hour: 950,
    currency: "ZAR",
    capacity: 40,
    rating: 5.0,
    reviews: 47,
    thumbnail_url:
      "https://images.unsplash.com/photo-1536566482680-fca31930a0bd?auto=format&fit=crop&w=800&q=80",
    is_featured: false,
    lat: -33.925,
    lng: 18.424,
  },
  {
    id: "5",
    name: "Orbit Event Hall",
    slug: "orbit-event-hall",
    city: "Accra",
    country: "Ghana",
    category: "Event Halls",
    price_per_hour: 4000,
    currency: "GHS",
    capacity: 800,
    rating: 4.6,
    reviews: 203,
    thumbnail_url:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    is_featured: true,
    lat: 5.598,
    lng: -0.193,
  },
  {
    id: "6",
    name: "Canopy Private Dining",
    slug: "canopy-private-dining",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    category: "Private Dining",
    price_per_hour: 1200,
    currency: "XOF",
    capacity: 30,
    rating: 4.9,
    reviews: 38,
    thumbnail_url:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80",
    is_featured: false,
    lat: 5.360,
    lng: -4.008,
  },
  {
    id: "7",
    name: "The Rooftop Terrace",
    slug: "the-rooftop-terrace",
    city: "Accra",
    country: "Ghana",
    category: "Rooftop Venues",
    price_per_hour: 2200,
    currency: "GHS",
    capacity: 150,
    rating: 4.8,
    reviews: 77,
    thumbnail_url:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    is_featured: false,
    lat: 5.612,
    lng: -0.181,
  },
  {
    id: "8",
    name: "Pulse Auditorium",
    slug: "pulse-auditorium",
    city: "Lagos",
    country: "Nigeria",
    category: "Auditoriums",
    price_per_hour: 5500,
    currency: "NGN",
    capacity: 1000,
    rating: 4.7,
    reviews: 156,
    thumbnail_url:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
    is_featured: false,
    lat: 6.531,
    lng: 3.388,
  },
];

export const mockCities: MockCity[] = [
  {
    name: "Accra",
    country: "Ghana",
    venue_count: 142,
    image_url:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=600&h=400&q=80",
  },
  {
    name: "Lagos",
    country: "Nigeria",
    venue_count: 218,
    image_url:
      "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=600&h=400&q=80",
  },
  {
    name: "Nairobi",
    country: "Kenya",
    venue_count: 97,
    image_url:
      "https://images.unsplash.com/photo-1575994532959-cabe60e3a50d?auto=format&fit=crop&w=600&h=400&q=80",
  },
  {
    name: "Cape Town",
    country: "South Africa",
    venue_count: 183,
    image_url:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=600&h=400&q=80",
  },
  {
    name: "Abidjan",
    country: "Côte d'Ivoire",
    venue_count: 64,
    image_url:
      "https://images.unsplash.com/photo-1502680390469-be75c86b66b2?auto=format&fit=crop&w=600&h=400&q=80",
  },
  {
    name: "Kumasi",
    country: "Ghana",
    venue_count: 58,
    image_url:
      "https://images.unsplash.com/photo-1590389101765-7bece4c0e1b8?auto=format&fit=crop&w=600&h=400&q=80",
  },
];
