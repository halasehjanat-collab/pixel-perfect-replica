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
  payment?: Payment;
}
export type PaymentStatus = "paid" | "due" | "overdue";
export interface Payment {
  status: PaymentStatus;
  /** day of the current demo month the rent is due */
  dueDay: number;
  paidOn?: number;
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
export const paymentLabels: Record<PaymentStatus, string> = { paid: "مدفوع", due: "مستحق قريباً", overdue: "متأخر" };
export const PAYMENT_MONTH = "ديسمبر";
export const dueLabel = (day: number) => `${number(day)} ${PAYMENT_MONTH}`;
const tenants = ["أحمد الخطيب", "سارة المومني", "ليث العبادي", "رنا حدّاد", "يوسف الزعبي", "عمر القيسي", "هبة النسور"];
function makeBuilding(id: string, name: string, address: string, floors: number, special: Record<string, ApartmentStatus>, seed: number): Building {
  return {
    id, name, address, floors,
    apartments: Array.from({ length: floors * 4 }, (_, i) => {
      const floor = Math.floor(i / 4) + 1;
      const slot = i % 4;
      const num = `${floor}0${slot + 1}`;
      const status: ApartmentStatus = special[num] ?? ((i + seed) % 3 === 1 ? "available" : "occupied");
      const rented = status === "occupied" || status === "critical" || status === "maintenance";
      const k = i + seed;
      const payStatus: PaymentStatus = k % 5 === 0 ? "overdue" : k % 2 === 0 ? "paid" : "due";
      const dueDay = 1 + (slot % 3) * 7;
      return {
        id: `apt-${num}`, number: num, floor, slot, status,
        area: 115 + (slot % 2) * 20,
        rooms: 4 + (slot % 2),
        rent: 480 + (slot % 2) * 70 + floor * 10,
        ...(rented
          ? { tenant: tenants[k % tenants.length], payment: { status: payStatus, dueDay, ...(payStatus === "paid" ? { paidOn: dueDay } : {}) } }
          : {}),
      };
    }),
  };
}
export const buildings: Building[] = [
  makeBuilding("b1", "برج الياسمين", "شارع عبد الله غوشة، عمّان", 10, { "402": "critical", "502": "maintenance", "701": "maintenance", "903": "inactive" }, 0),
  makeBuilding("b2", "عمارة الزيتون", "خلدا، عمّان", 6, { "301": "maintenance", "504": "inactive" }, 1),
  makeBuilding("b3", "برج النخيل", "الصويفية، عمّان", 8, { "203": "critical", "602": "maintenance" }, 2),
];
export const building: Building = buildings[0]!;
export function paymentSummary(apartments: Apartment[]) {
  const rows = apartments.filter((a) => a.payment);
  const sum = (s: PaymentStatus) => rows.filter((a) => a.payment!.status === s);
  return {
    paid: sum("paid").length,
    due: sum("due").length,
    overdue: sum("overdue").length,
    collected: sum("paid").reduce((t, a) => t + a.rent, 0),
    outstanding: rows.filter((a) => a.payment!.status !== "paid").reduce((t, a) => t + a.rent, 0),
  };
}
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
