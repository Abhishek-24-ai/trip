export type TripType =
  | "solo"
  | "friends"
  | "family"
  | "couple"
  | "road_trip"
  | "college"
  | "corporate";

export type TransportMode =
  | "own_car"
  | "rental_car"
  | "bike"
  | "train"
  | "bus"
  | "other";

export type FuelType = "petrol" | "diesel" | "cng" | "electric";

export type VehicleType =
  | "hatchback"
  | "sedan"
  | "suv"
  | "mpv"
  | "bike"
  | "scooter"
  | "ev_car"
  | "ev_bike"
  | "van";

export type AccommodationPref =
  | "hostel"
  | "budget"
  | "mid_range"
  | "luxury"
  | "homestay";

export type FoodPref =
  | "street"
  | "local"
  | "standard"
  | "fine_dining"
  | "mixed";

export type ComfortLevel = "saver" | "balanced" | "comfort" | "premium";

export type ExpenseCategory =
  | "fuel"
  | "toll"
  | "parking"
  | "stay"
  | "food"
  | "tickets"
  | "transport"
  | "shopping"
  | "emergency"
  | "other";

export type TripStatus =
  | "draft"
  | "planning"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled";

export type DataSourceBadge = "live" | "estimated" | "demo";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  phone?: string;
  homeCity: string;
  preferredCurrency: "INR";
  preferredDistanceUnit: "km";
  preferredLanguage: "en" | "hi" | "kn" | "mr";
  preferredTransport: TransportMode;
  preferredComfort: ComfortLevel;
  dietaryPreference: string;
  isDemo?: boolean;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Destination {
  id: string;
  tripId: string;
  name: string;
  state?: string;
  country: string;
  lat: number;
  lng: number;
  orderIndex: number;
  stayNights: number;
  notes?: string;
  estimatedEntryFee: number;
}

export interface VehicleInfo {
  id: string;
  tripId?: string;
  name: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  mileageKmPerUnit: number;
  tankCapacityLitres?: number;
}

export interface TripMember {
  id: string;
  tripId: string;
  userId?: string;
  displayName: string;
  email?: string;
  role: "owner" | "editor" | "member" | "viewer";
  status: "pending" | "accepted" | "declined";
  avatarColor: string;
  joinedAt: string;
}

export interface ExpenseParticipant {
  memberId: string;
  shareAmount: number;
  isSettled: boolean;
}

export interface Expense {
  id: string;
  tripId: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: "INR";
  paidByMemberId: string;
  splitType: "equal" | "custom" | "percentage";
  participants: ExpenseParticipant[];
  expenseDate: string;
  notes?: string;
  createdAt: string;
}

export interface Settlement {
  id: string;
  tripId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  status: "pending" | "paid" | "confirmed";
  paymentMethod?: string;
  settledAt?: string;
}

export interface RouteLeg {
  fromName: string;
  toName: string;
  distanceKm: number;
  durationMinutes: number;
}

export interface TripRoute {
  provider: "osrm" | "google" | "mapbox" | "estimated";
  distanceKm: number;
  durationMinutes: number;
  geometry: [number, number][]; // [lat, lng][]
  legs: RouteLeg[];
  isEstimate: boolean;
  calculatedAt: string;
  summary: string;
  alternatives?: {
    summary: string;
    distanceKm: number;
    durationMinutes: number;
    geometry: [number, number][];
  }[];
}

export interface Trip {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  originName: string;
  originLat: number;
  originLng: number;
  startDate: string;
  endDate: string;
  travellersCount: number;
  tripType: TripType;
  transportMode: TransportMode;
  budgetPerPerson: number;
  accommodationPref: AccommodationPref;
  foodPref: FoodPref;
  comfortLevel: ComfortLevel;
  fuelPricePerLitre: number;
  tollEstimate: number;
  parkingEstimate: number;
  rentalCostPerDay: number;
  trainFarePerPerson: number;
  busFarePerPerson: number;
  foodBudgetBreakfast: number;
  foodBudgetLunch: number;
  foodBudgetDinner: number;
  foodBudgetSnacks: number;
  hotelPerNight: number;
  status: TripStatus;
  inviteCode: string;
  isDemo: boolean;
  coverImage?: string;
  destinations: Destination[];
  vehicle?: VehicleInfo;
  members: TripMember[];
  expenses: Expense[];
  settlements: Settlement[];
  plannedRestaurants?: DiscoveryPlace[];
  savedHotels?: DiscoveryPlace[];
  route?: TripRoute;
  roundTrip?: boolean;
  vehiclesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SavedPlace {
  id: string;
  userId: string;
  tripId?: string;
  name: string;
  category: "destination" | "hotel" | "restaurant" | "fuel" | "attraction" | "station";
  lat: number;
  lng: number;
  address?: string;
  rating?: number;
  priceHint?: string;
  provider: string;
  isDemo: boolean;
  externalUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface DiscoveryPlace {
  id: string;
  name: string;
  category: "fuel" | "ev_charging" | "hotel" | "hostel" | "guesthouse" | "restaurant" | "cafe" | "attraction" | "railway_station";
  lat: number;
  lng: number;
  address: string;
  distanceKm?: number;
  rating?: number;
  pricePerNight?: number;
  priceRange?: string;
  cuisine?: string;
  openingHours?: string;
  amenities?: string[];
  contact?: string;
  imageUrl?: string;
  providerUrl?: string;
  familyFriendly?: boolean;
  source: DataSourceBadge;
  provider: string;
  verifiedPrice?: boolean;
}

export interface TripInvitation {
  id: string;
  tripId: string;
  tripTitle: string;
  invitedEmail: string;
  invitedByName: string;
  role: "editor" | "member" | "viewer";
  status: "pending" | "accepted" | "declined";
  token: string;
  createdAt: string;
}

export interface LocationUpdate {
  id: string;
  tripId: string;
  memberId: string;
  displayName: string;
  avatarColor: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  speedKmh?: number;
  heading?: number;
  status: "active" | "paused" | "stopped";
  isDemo?: boolean;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  tripId?: string;
  type: "invite" | "expense" | "settlement" | "route" | "gps" | "ai" | "info";
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  tripId?: string;
  source?: "gemini" | "openai" | "local_engine";
  createdAt: string;
  dataNote?: string;
}

export interface TrainOption {
  trainNumber: string;
  trainName: string;
  fromStation: string;
  toStation: string;
  departure: string;
  arrival: string;
  duration: string;
  classes: { code: string; name: string; fare?: number; availability?: string }[];
  source: DataSourceBadge;
}

export interface WeatherSummary {
  location: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  condition: string;
  source: DataSourceBadge;
}

export interface ServiceStatus {
  id: string;
  name: string;
  category: "core" | "maps" | "ai" | "data";
  connected: boolean;
  mode: "live" | "free_open" | "demo";
  description: string;
  envVar: string;
}
