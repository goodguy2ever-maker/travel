export type Locale = "ru" | "uz" | "en";

export type AppRole = "admin" | "manager" | "content_manager";

export type CrmRole = "director" | "branch_head" | "manager" | "none";

export type BranchCode =
  | "all"
  | "fergana"
  | "tashkent"
  | "andijan"
  | "namangan"
  | "kokand"
  | "jizzakh";

export type LeadSource =
  | "website_b2c"
  | "website_b2b"
  | "tourvisor"
  | "telegram"
  | "instagram"
  | "phone"
  | "walk_in";

export type PaymentMethod = "ipak_yoli" | "cash" | "card" | "transfer" | "mixed";

export type TourStatus = "draft" | "published" | "archived";

export type PriceType = "per_person" | "per_package";

export type RequestType = "b2c_tour" | "b2c_custom" | "b2b_corporate";

export type RequestStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "offer_sent"
  | "confirmed"
  | "rejected"
  | "completed";

export type ReviewStatus = "pending" | "published" | "hidden";

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface DestinationTranslation {
  id?: string;
  destination_id?: string;
  locale: Locale;
  name: string;
  short_description: string | null;
  description: string | null;
  popular_cities: string[];
  country_info: Record<string, string>;
  seo_title: string | null;
  seo_description: string | null;
}

export interface DestinationRecord {
  id: string;
  slug: string;
  country_code: string | null;
  image_url: string | null;
  gallery_urls: string[];
  is_popular: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  destination_translations: DestinationTranslation[];
}

export interface CategoryTranslation {
  id?: string;
  category_id?: string;
  locale: Locale;
  name: string;
  description: string | null;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  category_translations: CategoryTranslation[];
}

export interface TourTranslation {
  id?: string;
  tour_id?: string;
  locale: Locale;
  title: string;
  city: string | null;
  short_description: string | null;
  full_description: string | null;
  included_items: string[];
  excluded_items: string[];
  itinerary: ItineraryDay[];
  additional_conditions: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

export interface TourImageRecord {
  id: string;
  tour_id: string;
  storage_path: string | null;
  url: string;
  is_main: boolean;
  sort_order: number;
  alt_ru: string | null;
  alt_uz: string | null;
  alt_en: string | null;
}

export interface TourDepartureRecord {
  id: string;
  tour_id: string;
  start_date: string;
  end_date: string;
  price: number;
  seats_left: number;
  status: "guaranteed" | "available" | "limited";
  guide_name: string | null;
}

export interface TourRecord {
  id: string;
  slug: string;
  destination_id: string | null;
  category_id: string | null;
  tour_type: string;
  travel_type: string;
  base_price: number;
  old_price: number | null;
  currency: string;
  price_type: PriceType;
  days: number;
  nights: number;
  start_date: string | null;
  end_date: string | null;
  available_seats: number | null;
  min_group_size?: number | null;
  max_group_size?: number | null;
  single_supplement?: number | null;
  hotel_name: string | null;
  hotel_category: string | null;
  room_type: string | null;
  meal_plan: string | null;
  status: TourStatus;
  is_featured: boolean;
  is_special_offer: boolean;
  sort_order: number;
  popularity_score: number;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  tour_translations: TourTranslation[];
  tour_images: TourImageRecord[];
  tour_departures?: TourDepartureRecord[];
  destination?: DestinationRecord | null;
  category?: CategoryRecord | null;
}

export interface ReviewTranslation {
  id?: string;
  review_id?: string;
  locale: Locale;
  content: string;
  trip_label: string | null;
}

export interface ReviewRecord {
  id: string;
  tour_id: string | null;
  author_name: string;
  author_location: string | null;
  rating: number;
  avatar_url: string | null;
  status: ReviewStatus;
  is_featured: boolean;
  created_at: string;
  reviews_translations: ReviewTranslation[];
}

export interface BannerRecord {
  id: string;
  key: string;
  image_url: string;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  title_ru: string | null;
  title_uz: string | null;
  title_en: string | null;
  subtitle_ru: string | null;
  subtitle_uz: string | null;
  subtitle_en: string | null;
  cta_ru: string | null;
  cta_uz: string | null;
  cta_en: string | null;
}

export interface CustomerRecord {
  id: string;
  full_name: string;
  phone: string;
  phone_normalized: string;
  email: string | null;
  first_contact_at: string;
  manager_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RequestNoteRecord {
  id: string;
  request_id: string;
  author_id: string | null;
  author_name?: string | null;
  note: string;
  created_at: string;
}

export interface DealTravelerRecord {
  id: string;
  request_id: string;
  full_name_latin: string;
  passport_number: string | null;
  birth_date: string | null;
  passport_expires_at: string | null;
  nationality: string;
  created_at: string;
}

export interface TourvisorOrderPayload {
  operator?: string;
  departure?: string;
  country?: string;
  region?: string;
  hotel?: string;
  flydate?: string;
  nights?: string | number;
  placement?: string;
  meal?: string;
  room?: string;
  tour?: string;
  operatorlink?: string;
  fuelcharge?: string | number;
}

export interface RequestRecord {
  id: string;
  reference_code: string;
  request_type: RequestType;
  tour_id: string | null;
  tour_title?: string | null;
  tour_slug?: string | null;
  customer_id: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  tourists_count: number;
  preferred_date: string | null;
  preferred_contact: string | null;
  comment: string | null;
  company_name: string | null;
  target_destination: string | null;
  desired_dates_text: string | null;
  status: RequestStatus;
  assigned_to: string | null;
  assigned_to_name?: string | null;
  locale: Locale;
  source_url: string | null;
  created_at: string;
  updated_at: string;
  request_notes?: RequestNoteRecord[];
  // CRM Extensions (optional for pre-migration backward compatibility)
  lead_source?: LeadSource;
  branch_code?: BranchCode;
  tourvisor_order_id?: string | null;
  tourvisor_payload?: TourvisorOrderPayload | null;
  sale_price?: number;
  cost_price?: number;
  paid_amount?: number;
  currency?: string;
  payment_method?: PaymentMethod | null;
  departure_date?: string | null;
  next_follow_up_at?: string | null;
  contract_number?: string | null;
  travelers?: DealTravelerRecord[];
}

export interface StaffUserRecord {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  is_active: boolean;
  role: AppRole | null;
  crm_enabled?: boolean;
  crm_role?: CrmRole;
  branch_code?: BranchCode;
  can_export_crm?: boolean;
  created_at: string;
}

export interface VisitorEventRecord {
  id: string;
  country_code: string;
  country_name: string | null;
  region: string | null;
  city: string | null;
  locale: string | null;
  path: string;
  device_type: string;
  referrer_host: string | null;
  created_at: string;
}

export interface SiteSettingsMap {
  brand: {
    name: string;
    tagline_ru: string;
    tagline_uz: string;
    tagline_en: string;
    default_locale: Locale;
  };
  contacts: {
    phone: string;
    phone_secondary: string;
    email: string;
    address_ru: string;
    address_uz: string;
    address_en: string;
    telegram: string;
    whatsapp: string;
    instagram: string;
    work_hours_ru: string;
    work_hours_uz: string;
    work_hours_en: string;
  };
}

export interface PageTranslation {
  id?: string;
  page_id?: string;
  locale: Locale;
  title: string;
  subtitle: string | null;
  content: Record<string, unknown>;
  seo_title: string | null;
  seo_description: string | null;
}

export interface PageRecord {
  id: string;
  slug: string;
  is_published: boolean;
  updated_at: string;
  page_translations: PageTranslation[];
}

export interface ActivityLogRecord {
  id: string;
  actor_id: string | null;
  actor_name?: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
