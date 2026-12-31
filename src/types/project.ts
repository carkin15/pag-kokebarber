export type IconName =
  | "arrow"
  | "calendar"
  | "check"
  | "clock"
  | "crown"
  | "flag"
  | "heart"
  | "instagram"
  | "mail"
  | "map"
  | "menu"
  | "phone"
  | "play"
  | "razor"
  | "scissors"
  | "shield"
  | "spark"
  | "star"
  | "tiktok"
  | "users"
  | "whatsapp"
  | "x";

export type OnlinePaymentProvider = "mercadopago" | "transbank" | "khipu";

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  description: string;
  imageUrl?: string;
  active: boolean;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  duration: string;
  description: string;
  tag: string;
  icon: IconName;
  price: number;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  detail: string;
  initials: string;
  approved: boolean;
  createdAt: string;
}

export interface BookingHoldItem {
  id: string;
  date: string;
  timeSlot: string;
  count: number;
  sessionToken: string;
  expiresAt: string;
}

export interface BookingItem {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  count: number;
  message: string;
  selectedServices?: { id: string; title: string; price: number }[];
  totalPrice?: number;
  depositAmount?: number;
  transferSenderName?: string;
  paymentMethod: "transferencia" | "mercadopago" | "transbank" | "khipu" | "local";
  paymentStatus: "pendiente" | "pagado" | "reembolsado";
  status: "pendiente" | "confirmada" | "completada" | "cancelada";
  refundedAt?: string;
  refundNote?: string;
  receiptImage?: string;
  createdAt: string;
}

export interface SiteConfig {
  barberName: string;
  brandName: string;
  brandTagline: string;
  logoUrl?: string;
  barberPhotoUrl?: string;
  heroEyebrow: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutHighlight: string;
  aboutSubtitle: string;
  storyKicker: string;
  storyTitle: string;
  storyDescription: string;
  scheduleWeekdaysText: string;
  scheduleWeekendText: string;
  addressText: string;
  googleMapsUrl: string;
  paymentPolicyText: string;
  requireDeposit: boolean;
  basePriceCLP: number;
  maxCapacityPerSlot: number;
  adminEmail: string;
  whatsappNumber: string;
  phoneDisplay: string;
  instagramUrl: string;
  tiktokUrl: string;
  bankDetails: string;
  mercadoPagoLink: string;
  enableMercadoPago?: boolean;
  enableTransbank?: boolean;
  transbankCommerceCode?: string;
  enableKhipu?: boolean;
  khipuPaymentLink?: string;
  adminPassword: string;
}

export interface SiteMetrics {
  pageViews: number;
  bookingClicks: number;
  sectionViews: Record<string, number>;
}