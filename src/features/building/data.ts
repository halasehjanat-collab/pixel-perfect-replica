export type ApartmentStatus = "available" | "occupied" | "maintenance" | "critical" | "inactive";
export type MaintenanceStatus = "new" | "progress" | "pending" | "resolved";
export interface Rental {
  price: number;
  start?: string;
  end?: string;
  payment?: string;
  due?: string;
}
export interface Apartment {
  id: string;
  number: string;
  floor: number;
  slot: number;
  status: ApartmentStatus;
  area: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  balcony: boolean;
  furnished: boolean;
  rental: Rental;
  lastMaintenance: string;
}
export interface Floor {
  id: number;
  name: string;
}
export interface Facility {
  id: string;
  name: string;
  category: "shared" | "private";
  description: string;
  status: string;
  position: [number, number, number];
}
export interface Maintenance {
  id: string;
  target: string;
  title: string;
  description: string;
  priority: "normal" | "high" | "critical";
  status: MaintenanceStatus;
  date: string;
  technician?: string;
  resolution?: string;
}
export interface Building {
  id: string;
  name: string;
  address: string;
  age: number;
  elevators: number;
  parking: number;
  fee: number;
  floors: Floor[];
  apartments: Apartment[];
  facilities: Facility[];
}
export const statusLabels: Record<ApartmentStatus, string> = {
  available: "متاحة",
  occupied: "مؤجرة",
  maintenance: "تحتاج صيانة",
  critical: "صيانة عاجلة",
  inactive: "غير متاحة",
};
export const maintenanceLabels: Record<MaintenanceStatus, string> = {
  new: "جديد",
  progress: "قيد التنفيذ",
  pending: "قيد الانتظار",
  resolved: "تم الحل",
};
export const floorName = (floor: number) =>
  [
    "الطابق الأرضي",
    "الطابق الأول",
    "الطابق الثاني",
    "الطابق الثالث",
    "الطابق الرابع",
    "الطابق الخامس",
  ][floor] ?? `الطابق ${floor}`;
const statuses: ApartmentStatus[] = [
  "occupied",
  "occupied",
  "available",
  "occupied",
  "occupied",
  "available",
  "occupied",
  "occupied",
  "maintenance",
  "occupied",
  "occupied",
  "available",
  "occupied",
  "critical",
  "occupied",
  "occupied",
  "available",
  "occupied",
  "maintenance",
  "occupied",
  "occupied",
  "available",
  "inactive",
  "occupied",
];
export const building: Building = {
  id: "b1",
  name: "برج الياسمين",
  address: "شارع عبد الله غوشة، عمّان، الأردن",
  age: 5,
  elevators: 2,
  parking: 16,
  fee: 35,
  floors: Array.from({ length: 6 }, (_, id) => ({ id, name: floorName(id) })),
  apartments: Array.from({ length: 24 }, (_, i) => ({
    id: `apt-${i}`,
    number: `${Math.floor(i / 4) + 1}0${(i % 4) + 1}`,
    floor: Math.floor(i / 4),
    slot: i % 4,
    status: statuses[i] ?? "available",
    area: 110 + (i % 4) * 15,
    rooms: 5 + (i % 2),
    bedrooms: 2 + (i % 2),
    bathrooms: 2,
    balcony: true,
    furnished: i % 3 === 0,
    rental: {
      price: 450 + (i % 4) * 50,
      ...(statuses[i] === "occupied"
        ? { start: "2026-01-01", end: "2026-12-31", payment: "مدفوع", due: "2027-01-01" }
        : {}),
    },
    lastMaintenance: "2026-10-15",
  })),
  facilities: [
    {
      id: "entrance",
      name: "المدخل الرئيسي",
      category: "shared",
      description: "مدخل آمن مع نظام دخول إلكتروني واستقبال.",
      status: "يعمل بشكل طبيعي",
      position: [0, 0.9, 3.15],
    },
    {
      id: "elevator",
      name: "المصاعد",
      category: "shared",
      description: "مصعدان، سعة كل مصعد ٨ أشخاص. آخر فحص: ١٥ نوفمبر ٢٠٢٦.",
      status: "الصيانة الدورية مستحقة",
      position: [0, 9, 0],
    },
    {
      id: "stairs",
      name: "بيت الدرج",
      category: "shared",
      description: "درج طوارئ يصل جميع الطوابق ومجهز بإنارة احتياطية.",
      status: "يعمل بشكل طبيعي",
      position: [0, 6, -3],
    },
    {
      id: "roof",
      name: "السطح",
      category: "shared",
      description: "سطح مشترك مع خزانات مياه وغرفة خدمات.",
      status: "يعمل بشكل طبيعي",
      position: [0, 18.4, 0],
    },
    {
      id: "parking",
      name: "مواقف السيارات",
      category: "shared",
      description: "١٦ موقفاً مع مدخل مخصص وكاميرات مراقبة.",
      status: "١٢ موقفاً مستخدماً من ١٦",
      position: [6, 0.2, 0],
    },
    {
      id: "garden",
      name: "الحديقة المشتركة",
      category: "shared",
      description: "مساحة خضراء مشتركة مع جلسات ونظام ري.",
      status: "يعمل بشكل طبيعي",
      position: [-6, 0.3, 1],
    },
    {
      id: "private-garden",
      name: "الحدائق الخاصة",
      category: "private",
      description: "حديقة خاصة ملحقة بالشقة ١٠٣، غير متاحة للاستخدام المشترك.",
      status: "مخصصة للشقة ١٠٣",
      position: [-4.6, 0.3, -3],
    },
    {
      id: "shelter",
      name: "الغرفة المحمية",
      category: "shared",
      description: "غرفة محمية في الطابق الأرضي، مجهزة بمستلزمات الطوارئ.",
      status: "جاهزة",
      position: [-1, 0.8, -2],
    },
    {
      id: "storage",
      name: "غرف التخزين",
      category: "private",
      description: "٤ غرف تخزين مخصصة للوحدات السكنية في الطابق الأرضي.",
      status: "٣ غرف مستخدمة",
      position: [1.3, 0.6, -2],
    },
    {
      id: "cameras",
      name: "كاميرات المراقبة",
      category: "shared",
      description: "٦ كاميرات تغطي المداخل والمواقف والمساحات المشتركة.",
      status: "جميع الكاميرات متصلة",
      position: [3.6, 2.4, 3],
    },
    {
      id: "lounge",
      name: "المساحة المشتركة",
      category: "shared",
      description: "ردهة استقبال وجلسة مشتركة للسكان في الطابق الأرضي.",
      status: "يعمل بشكل طبيعي",
      position: [0, 0.6, 1.4],
    },
  ],
};
export const initialMaintenance: Maintenance[] = [
  {
    id: "m1",
    target: "apt-13",
    title: "تسرّب مياه في الحمّام",
    description: "تسرّب من خط المياه الرئيسي، يتطلب فحصاً وإصلاحاً عاجلاً.",
    priority: "critical",
    status: "new",
    date: "2026-12-04",
    technician: "فريق السباكة",
  },
  {
    id: "m2",
    target: "elevator",
    title: "الصيانة الدورية للمصعد",
    description: "فحص الكابلات ونظام الأمان وتشحيم الأجزاء المتحركة.",
    priority: "high",
    status: "progress",
    date: "2026-12-03",
    technician: "فريق المصاعد",
  },
  {
    id: "m3",
    target: "apt-8",
    title: "إصلاح وحدة التكييف",
    description: "ضعف في التبريد، فحص الضاغط وتنظيف المرشحات.",
    priority: "normal",
    status: "pending",
    date: "2026-12-02",
  },
  {
    id: "m4",
    target: "apt-18",
    title: "فحص التمديدات الكهربائية",
    description: "فحص قاطع الكهرباء في المطبخ.",
    priority: "high",
    status: "new",
    date: "2026-12-03",
  },
  {
    id: "m5",
    target: "garden",
    title: "صيانة شبكة الري",
    description: "استبدال وصلة شبكة الري في الحديقة.",
    priority: "normal",
    status: "resolved",
    date: "2026-11-28",
    technician: "فريق الحدائق",
    resolution: "تم استبدال الوصلة وفحص النظام بنجاح.",
  },
];
export function summarize(apartments: Apartment[]) {
  const occupied = apartments.filter((a) => a.status === "occupied");
  return {
    total: apartments.length,
    occupied: occupied.length,
    available: apartments.filter((a) => a.status === "available").length,
    maintenance: apartments.filter((a) => a.status === "maintenance" || a.status === "critical")
      .length,
    inactive: apartments.filter((a) => a.status === "inactive").length,
    occupancy: apartments.length ? Math.round((occupied.length / apartments.length) * 100) : 0,
    income: occupied.reduce((sum, a) => sum + a.rental.price, 0),
  };
}
export function visibleApartments(
  data: Building,
  floor: number | null,
  status: ApartmentStatus | "all",
) {
  return data.apartments.filter(
    (a) => (floor === null || a.floor === floor) && (status === "all" || a.status === status),
  );
}
export const number = (value: number) => value.toLocaleString("ar-JO");
