export type IconName =
  | "apple" | "arrow" | "book" | "calendar" | "check" | "clock" | "flag"
  | "game" | "heart" | "instagram" | "lotus" | "mail" | "menu" | "palette"
  | "phone" | "play" | "puppet" | "school" | "shield" | "speaker" | "spark"
  | "tiktok" | "users" | "whatsapp" | "x" | "youtube";

export type AnimalKind =
  | "picaflor" | "zorzal" | "mirlo" | "tenca" | "condor" | "halcon"
  | "puma" | "zorro" | "vizcacha" | "cururo" | "degu" | "culebra"
  | "libelula" | "mariposa" | "gallo";

export type OnlinePaymentProvider = "mercadopago" | "transbank" | "khipu";

export interface CharacterItem {
  id: string;
  kind: AnimalKind;
  name: string;
  species: string;
  value: string;
  description: string;
  sound: "bird" | "low" | "soft" | "buzz";
  imageUrl?: string;
  audioUrl?: string;
  active: boolean;
  order: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  time: string;
  description: string;
  focus: string;
  icon: IconName;
  price?: number;
}

export interface ValueItem {
  id: string;
  title: string;
  description: string;
  icon: IconName;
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

export interface BankTransferRecord {
  id: string;
  senderName: string;
  amount: number;
  transferDate: string;
  rawSubject?: string;
  matchedBookingId?: string;
}

export interface BookingItem {
  id: string;
  type: "family" | "school";
  guardian: string;
  childOrInstitution: string;
  ageOrLevel: string;
  count: number;
  phone: string;
  email: string;
  date: string;
  time: string;
  message: string;
  selectedActivities?: { id: string; title: string; price: number }[];
  totalPrice?: number;
  depositAmount?: number;
  transferSenderName?: string;
  verificationNote?: string;
  paymentMethod: "transferencia" | "mercadopago" | "transbank" | "khipu";
  paymentStatus: "pendiente" | "pagado";
  status: "pendiente" | "confirmada" | "completada" | "cancelada";
  receiptImage?: string;
  createdAt: string;
}

export interface SiteConfig {
  teacherName: string;
  brandName: string;
  brandTagline: string;
  logoUrl?: string;
  heroEyebrow: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  experienceKicker: string;
  experienceTitle: string;
  experienceHighlight: string;
  experienceSubtitle: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutDescription: string;
  familyScheduleText: string;
  schoolScheduleText: string;
  paymentPolicyText: string;
  sessionPriceCLP: number;
  maxCapacityPerSlot?: number;
  adminEmail: string;
  whatsappNumber: string;
  phoneDisplay: string;
  instagramUrl: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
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
  characterClicks: Record<string, number>;
  sectionViews: Record<string, number>;
}