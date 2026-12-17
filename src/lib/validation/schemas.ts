import { z } from "zod";

export const localeSchema = z.enum(["ru", "uz", "en"]);

export const b2cRequestSchema = z.object({
  request_type: z.enum(["b2c_tour", "b2c_custom"]).default("b2c_tour"),
  tour_id: z.string().uuid().nullable().optional(),
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  email: z.string().trim().email().max(150).optional().or(z.literal("")),
  tourists_count: z.coerce.number().int().min(1).max(200).default(2),
  preferred_date: z.string().trim().max(30).optional().or(z.literal("")),
  preferred_contact: z.enum(["phone", "telegram", "whatsapp", "email"]).default("phone"),
  comment: z.string().trim().max(2000).optional().or(z.literal("")),
  target_destination: z.string().trim().max(160).optional().or(z.literal("")),
  locale: localeSchema.default("ru"),
  source_url: z.string().trim().max(400).optional().or(z.literal("")),
  website_hp: z.string().max(200).optional().or(z.literal("")),
});

export const b2bRequestSchema = z.object({
  request_type: z.literal("b2b_corporate").default("b2b_corporate"),
  company_name: z.string().trim().min(2).max(180),
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  email: z.string().trim().email().max(150).optional().or(z.literal("")),
  tourists_count: z.coerce.number().int().min(1).max(500).default(10),
  target_destination: z.string().trim().max(200).optional().or(z.literal("")),
  desired_dates_text: z.string().trim().max(160).optional().or(z.literal("")),
  comment: z.string().trim().max(2500).optional().or(z.literal("")),
  locale: localeSchema.default("ru"),
  source_url: z.string().trim().max(400).optional().or(z.literal("")),
  website_hp: z.string().max(200).optional().or(z.literal("")),
});

export const staffCreateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(100),
  role: z.enum(["admin", "manager", "content_manager"]),
});

export const requestStatusSchema = z.enum([
  "new",
  "contacted",
  "in_progress",
  "offer_sent",
  "confirmed",
  "rejected",
  "completed",
]);

export const tourUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(160),
  destination_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  tour_type: z.enum(["international", "domestic", "corporate"]).default("international"),
  travel_type: z.enum(["group", "individual", "family", "vip"]).default("group"),
  base_price: z.coerce.number().min(0).max(1000000),
  old_price: z.coerce.number().min(0).max(1000000).nullable().optional(),
  currency: z.string().trim().min(3).max(6).default("USD"),
  price_type: z.enum(["per_person", "per_package"]).default("per_person"),
  days: z.coerce.number().int().min(1).max(180),
  nights: z.coerce.number().int().min(0).max(180),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  available_seats: z.coerce.number().int().min(0).max(1000).nullable().optional(),
  min_group_size: z.coerce.number().int().min(1).max(100).nullable().optional(),
  max_group_size: z.coerce.number().int().min(1).max(500).nullable().optional(),
  single_supplement: z.coerce.number().min(0).max(50000).nullable().optional(),
  hotel_name: z.string().trim().max(200).nullable().optional(),
  hotel_category: z.string().trim().max(80).nullable().optional(),
  room_type: z.string().trim().max(120).nullable().optional(),
  meal_plan: z.string().trim().max(120).nullable().optional(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  is_featured: z.boolean().default(false),
  is_special_offer: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});
