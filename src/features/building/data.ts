export type ApartmentStatus = "available" | "occupied" | "maintenance" | "critical" | "inactive";
export type Health = "healthy" | "warning" | "critical" | "inactive";
export type MaintenanceStatus = "new" | "progress" | "pending" | "resolved";
export interface Apartment {
  id: string;
  number: string;
  floor: number;
  /** 0 front-right, 1 front-left, 2 back-right, 3 back-left */
  slot: number;
  status: ApartmentStatus;
  area: number;
  rooms: number;
  rent: number;
  tenant?: string;
}
export interface Maintenance {
  id: string;
  target: string;
  title: string;
  kind: "water" | "elevator" | "electric" | "periodic" | "ac";
  priority: "warning" | "critical";
  status: MaintenanceStatus;
  date: string;
  technician?: string;
}
export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  tone: Health;
}
export interface Building {
  id: string;
  name: string;
  address: string;
  floors: number;
  apartments: Apartment[];
}
export const statusLabels: Record<ApartmentStatus, string> = {
  available: "متاحة للإيجار",
  occupied: "مؤجرة",
  maintenance: "تحتاج متابعة",
  critical: "عطل حرج",
  inactive: "غير مفعّلة",
};
export const healthLabels: Record<Health, string> = {
  healthy: "سليم",
  warning: "تنبيه",
  critical: "عطل حرج",
  inactive: "غير مفعّل",
};
export const maintenanceLabels: Record<MaintenanceStatus, string> = {
  new: "جديد",
  progress: "قيد التنفيذ",
  pending: "بانتظار قطع",
  resolved: "تم الحل",
};
export const health = (s: ApartmentStatus): Health =>
  s === "maintenance" ? "warning" : s === "critical" ? "critical" : s === "inactive" ? "inactive" : "healthy";
export const floorName = (floor: number) => (floor === 0 ? "الطابق الأرضي" : `الطابق ${number(floor)}`);
export const number = (value: number) => value.toLocaleString("ar-EG");
const FLOORS = 10;
const special: Record<string, ApartmentStatus> = {
  "402": "critical",
  "502": "maintenance",
  "701": "maintenance",
  "903": "inactive",
};
const tenants = ["أحمد الخطيب", "سارة المومني", "ليث العبادي", "رنا حدّاد", "يوسف الزعبي"];
export const building: Building = {
  id: "b1",
  name: "برج الياسمين",
  address: "شارع عبد الله غوشة، عمّان",
  floors: FLOORS,
  apartments: Array.from({ length: FLOORS * 4 }, (_, i) => {
    const floor = Math.floor(i / 4) + 1;
    const slot = i % 4;
    const num = `${floor}0${slot + 1}`;
    const status: ApartmentStatus = special[num] ?? (i % 3 === 1 ? "available" : "occupied");
    return {
      id: `apt-${num}`,
      number: num,
      floor,
      slot,
      status,
      area: 115 + (slot % 2) * 20,
      rooms: 4 + (slot % 2),
      rent: 480 + (slot % 2) * 70 + floor * 10,
      ...(status === "occupied" || status === "critical" || status === "maintenance"
        ? { tenant: tenants[i % tenants.length] }
        : {}),
    };
  }),
};
export const initialMaintenance: Maintenance[] = [
  { id: "m1", target: "apt-402", title: "تسرّب مياه", kind: "water", priority: "critical", status: "new", date: "منذ ٢٠ دقيقة", technician: "فريق السباكة" },
  { id: "m2", target: "floor-7", title: "صيانة مصعد", kind: "elevator", priority: "warning", status: "progress", date: "اليوم ٠٩:٤٠", technician: "فريق المصاعد" },
  { id: "m3", target: "apt-502", title: "ضعف في التكييف", kind: "ac", priority: "warning", status: "pending", date: "أمس" },
  { id: "m4", target: "floor-2", title: "صيانة دورية", kind: "periodic", priority: "warning", status: "new", date: "أمس" },
  { id: "m5", target: "apt-701", title: "فحص التمديدات الكهربائية", kind: "electric", priority: "warning", status: "progress", date: "قبل يومين", technician: "خالد النعيمي" },
];
export const initialActivity: ActivityItem[] = [
  { id: "a1", text: "تم استلام شكوى جديدة – الشقة ٤٠٢", time: "منذ ٥ دقائق", tone: "critical" },
  { id: "a2", text: "تم تعيين مهمة لفني المصاعد", time: "منذ ٨ دقائق", tone: "warning" },
  { id: "a3", text: "تم إغلاق طلب صيانة – الشقة ٢٠٣", time: "منذ ١٥ دقيقة", tone: "healthy" },
  { id: "a4", text: "تم تحديث حالة الشقة ٩٠٣", time: "منذ ساعة", tone: "inactive" },
];
export function summarize(apartments: Apartment[]) {
  const count = (h: Health) => apartments.filter((a) => health(a.status) === h).length;
  return {
    total: apartments.length,
    healthy: count("healthy"),
    warning: count("warning"),
    critical: count("critical"),
    inactive: count("inactive"),
    occupied: apartments.filter((a) => a.status === "occupied").length,
  };
}
export function targetLabel(target: string) {
  if (target.startsWith("floor-")) return floorName(Number(target.slice(6)));
  const a = building.apartments.find((x) => x.id === target);
  return a ? `${floorName(a.floor)} – شقة ${number(Number(a.number))}` : target;
}
