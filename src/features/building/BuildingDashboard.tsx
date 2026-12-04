import { lazy, Suspense, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpLeft,
  Bell,
  Building2,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  CircleHelp,
  DoorOpen,
  Expand,
  Eye,
  Focus,
  Globe2,
  Home,
  Layers3,
  LayoutDashboard,
  Leaf,
  MapPin,
  Maximize2,
  Minus,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  building,
  floorName,
  initialMaintenance,
  maintenanceLabels,
  number,
  statusLabels,
  summarize,
  visibleApartments,
  type ApartmentStatus,
  type Maintenance,
  type MaintenanceStatus,
} from "./data";
import type { SceneAction } from "./BuildingScene";
const BuildingScene = lazy(() => import("./BuildingScene"));
type View = "overview" | "apartments" | "maintenance" | "facilities" | "building";
const navigation: [View, string, typeof Home][] = [
  ["overview", "نظرة عامة", LayoutDashboard],
  ["apartments", "الوحدات السكنية", Home],
  ["maintenance", "إدارة الصيانة", Wrench],
  ["facilities", "المرافق المشتركة", Layers3],
  ["building", "معلومات المبنى", Building2],
];
const statusOptions: ApartmentStatus[] = [
  "available",
  "occupied",
  "maintenance",
  "critical",
  "inactive",
];
export default function BuildingDashboard() {
  const [view, setView] = useState<View>("overview");
  const [floor, setFloor] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [isolated, setIsolated] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [statusMode, setStatusMode] = useState(true);
  const [ready, setReady] = useState(false);
  const [action, setAction] = useState<SceneAction>({ name: "reset", serial: 0 });
  const [requests, setRequests] = useState(initialMaintenance);
  const [filter, setFilter] = useState<ApartmentStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [popover, setPopover] = useState<"notifications" | "language" | "profile" | null>(null);
  const [requestFilter, setRequestFilter] = useState<MaintenanceStatus | "all">("all");
  const allStats = useMemo(() => summarize(building.apartments), []);
  const units = visibleApartments(building, floor, filter).filter((a) => a.number.includes(query));
  const floorStats = summarize(visibleApartments(building, floor, "all"));
  const apartment = building.apartments.find((a) => a.id === selected);
  const facility = building.facilities.find((f) => f.id === selected);
  const activeRequests = requests.filter((r) => r.status !== "resolved");
  const select = (id: string) => {
    setSelected(id);
    const a = building.apartments.find((a) => a.id === id);
    if (a) setFloor(a.floor);
  };
  const command = (name: SceneAction["name"]) => setAction((a) => ({ name, serial: a.serial + 1 }));
  const changeFloor = (id: number | null) => {
    setFloor(id);
    setSelected(null);
    if (id === null) setIsolated(false);
  };
  const togglePopover = (name: typeof popover) => setPopover((p) => (p === name ? null : name));
  const targetName = (target: string) => {
    const a = building.apartments.find((u) => u.id === target);
    return a
      ? `الشقة ${number(Number(a.number))}`
      : (building.facilities.find((f) => f.id === target)?.name ?? target);
  };
  const updateRequest = (id: string, status: MaintenanceStatus) =>
    setRequests((rows) =>
      rows.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              ...(status === "resolved"
                ? { resolution: "تم إغلاق الطلب في الواجهة التجريبية." }
                : {}),
            }
          : r,
      ),
    );
  const exportUnits = () => {
    const csv =
      "\uFEFFرقم الشقة,الطابق,الحالة,المساحة,الإيجار الشهري\n" +
      units
        .map((a) =>
          [a.number, floorName(a.floor), statusLabels[a.status], a.area, a.rental.price].join(","),
        )
        .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "وحدات-برج-الياسمين-بيانات-توضيحية.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  function MaintenanceRow({
    request: r,
    editable = false,
  }: {
    request: Maintenance;
    editable?: boolean;
  }) {
    return (
      <div className={`maintenance-row priority-${r.priority}`}>
        <div className="request-icon">
          <Wrench size={17} />
        </div>
        <div className="request-copy">
          <strong>{r.title}</strong>
          <span>
            {targetName(r.target)} <i>·</i> {r.date}
          </span>
          {editable && <p>{r.description}</p>}
          {editable && r.technician && <span>الفني المكلّف: {r.technician}</span>}
          {editable && r.resolution && <p className="text-available">{r.resolution}</p>}
        </div>
        {editable ? (
          <select
            aria-label={`حالة ${r.title}`}
            className="field request-select"
            value={r.status}
            onChange={(e) => updateRequest(r.id, e.target.value as MaintenanceStatus)}
          >
            {Object.entries(maintenanceLabels).map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <span className={`priority-label priority-${r.priority}`}>
            {r.priority === "critical" ? "عاجل" : r.priority === "high" ? "مرتفع" : "عادي"}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="dashboard" dir="rtl">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="مفتاح">
          مفتاح
          <span className="brand-symbol">
            <Building2 size={29} />
          </span>
        </a>
        <div className="workspace-label">إدارة العقارات</div>
        <nav>
          {navigation.map(([id, label, Icon]) => (
            <Button
              key={id}
              aria-label={label}
              title={label}
              variant={view === id ? "navActive" : "nav"}
              onClick={() => setView(id)}
            >
              <Icon />
              <span>{label}</span>
              {view === id && <span className="nav-dot" />}
              {id === "maintenance" && (
                <span className="nav-count">{number(activeRequests.length)}</span>
              )}
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note">
            <ShieldCheck size={18} />
            <span>مساحة إدارة آمنة</span>
          </div>
          <Button variant="nav" onClick={() => togglePopover("profile")}>
            <span className="avatar">م ع</span>
            <span className="user-copy">
              <strong>مدير العقار</strong>
              <small>إدارة تجريبية</small>
            </span>
            <ChevronLeft />
          </Button>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumb">
            العقارات <ChevronLeft size={13} />
            <span>{building.name}</span>
          </div>
          <div className="topbar-actions">
            <span className="today">٤ ديسمبر ٢٠٢٦</span>
            <div className="header-divider" />
            <Button
              variant="ghost"
              size="icon"
              title="اللغة"
              aria-label="اللغة"
              onClick={() => togglePopover("language")}
            >
              <Globe2 />
            </Button>
            <span className="language-label">العربية</span>
            <Button
              variant="ghost"
              size="icon"
              title="الإشعارات"
              aria-label="الإشعارات"
              className="notification-button"
              onClick={() => togglePopover("notifications")}
            >
              <Bell />
              <span className="notification-dot" />
            </Button>
            <span className="avatar small">م ع</span>
          </div>
          {popover && (
            <div className="header-popover">
              <div className="section-title">
                <strong>
                  {popover === "notifications"
                    ? "الإشعارات"
                    : popover === "language"
                      ? "لغة الواجهة"
                      : "الحساب التجريبي"}
                </strong>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="إغلاق"
                  onClick={() => setPopover(null)}
                >
                  <X />
                </Button>
              </div>
              {popover === "notifications" ? (
                <>
                  {activeRequests.slice(0, 3).map((r) => (
                    <Button
                      key={r.id}
                      variant="nav"
                      onClick={() => {
                        setView("maintenance");
                        setPopover(null);
                      }}
                    >
                      <Bell />
                      <span>{r.title}</span>
                    </Button>
                  ))}
                </>
              ) : popover === "language" ? (
                <>
                  <div className="language-choice">
                    العربية <Check size={16} />
                  </div>
                  <div className="muted-option">
                    English <span>قريباً</span>
                  </div>
                  <div className="muted-option">
                    עברית <span>قريباً</span>
                  </div>
                </>
              ) : (
                <>
                  <p>مدير العقار · إدارة تجريبية</p>
                  <span className="demo-note">حساب توضيحي، دون معلومات مستأجرين خاصة.</span>
                </>
              )}
            </div>
          )}
        </header>
        <main className="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span className="live-dot" /> لوحة إدارة المبنى{" "}
                <span className="demo-badge">بيانات توضيحية</span>
              </div>
              <h1>{building.name}</h1>
              <p>
                <MapPin size={14} />
                {building.address}
              </p>
            </div>
            <div className="building-pill">
              <span className="building-icon">
                <Building2 size={22} />
              </span>
              <div>
                <strong>مبنى سكني</strong>
                <span>٦ طوابق · ٢٤ وحدة سكنية</span>
              </div>
              <span className="health-tag">
                <span className="live-dot" />
                نشط
              </span>
            </div>
          </div>
          <section className="stats-strip" aria-label="إحصائيات المبنى">
            <Stat
              icon={Home}
              label="إجمالي الوحدات"
              value={number(allStats.total)}
              detail="وحدة سكنية"
            />
            <Stat
              icon={DoorOpen}
              label="الوحدات المتاحة"
              value={number(allStats.available)}
              detail="جاهزة للتأجير"
              tone="available"
            />
            <Stat
              icon={Users}
              label="نسبة الإشغال"
              value={`${number(allStats.occupancy)}٪`}
              detail={`${number(allStats.occupied)} وحدة مؤجرة`}
              tone="occupied"
            />
            <Stat
              icon={Wallet}
              label="الدخل الشهري"
              value={number(allStats.income)}
              detail="دينار أردني"
              tone="primary"
            />
          </section>
          <div className="workspace-grid">
            <section className="building-viewport">
              <div className="viewport-header">
                <div className="section-title">
                  <span className="mini-icon">
                    <Building2 size={17} />
                  </span>
                  <h2>العرض التفاعلي للمبنى</h2>
                  <span className="view-label">ثلاثي الأبعاد</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  title="إعادة ضبط العرض"
                  aria-label="إعادة ضبط العرض"
                  onClick={() => {
                    command("reset");
                    changeFloor(null);
                    setExpanded(false);
                  }}
                >
                  <RotateCcw />
                </Button>
              </div>
              <div className="scene-container" {...(ready ? { "data-scene-ready": "true" } : {})}>
                <Suspense fallback={<div className="scene-fallback">جارٍ تحميل العرض…</div>}>
                  <BuildingScene
                    building={building}
                    floor={floor}
                    selected={selected}
                    isolated={isolated}
                    expanded={expanded}
                    statusMode={statusMode}
                    action={action}
                    onSelect={select}
                    onReady={() => setReady(true)}
                  />
                </Suspense>
                <div className="scene-legend">
                  <span className="legend-heading">حالة الوحدات</span>
                  {statusOptions.map((s) => (
                    <div key={s}>
                      <span className={`status-dot status-${s}`} />
                      {statusLabels[s]}
                    </div>
                  ))}
                </div>
                <div className="floor-rail">
                  <span>الطوابق</span>
                  {[...building.floors].reverse().map((f) => (
                    <Button
                      key={f.id}
                      variant={floor === f.id ? "floorActive" : "floor"}
                      title={f.name}
                      aria-label={f.name}
                      onClick={() => changeFloor(f.id)}
                    >
                      {f.id === 0 ? "أ" : number(f.id)}
                    </Button>
                  ))}
                  <Button
                    variant={floor === null ? "floorActive" : "floor"}
                    title="المبنى الكامل"
                    aria-label="المبنى الكامل"
                    onClick={() => changeFloor(null)}
                  >
                    <Building2 size={16} />
                  </Button>
                </div>
                <div className="scene-caption">
                  <span className="live-dot" />
                  {floor === null ? "المبنى الكامل" : floorName(floor)}
                  <span>·</span>
                  {number(floorStats.total)} وحدات
                </div>
                <div className="camera-tools">
                  <Button
                    variant="scene"
                    size="icon"
                    title="تكبير"
                    aria-label="تكبير"
                    onClick={() => command("in")}
                  >
                    <Plus />
                  </Button>
                  <Button
                    variant="scene"
                    size="icon"
                    title="تصغير"
                    aria-label="تصغير"
                    onClick={() => command("out")}
                  >
                    <Minus />
                  </Button>
                  <span />
                  <Button
                    variant="scene"
                    size="icon"
                    title="إعادة ضبط الكاميرا"
                    aria-label="إعادة ضبط الكاميرا"
                    onClick={() => command("reset")}
                  >
                    <RotateCcw />
                  </Button>
                </div>
              </div>
              <div className="viewport-toolbar">
                <div className="view-modes">
                  <Button variant="sceneActive" size="sm" onClick={() => command("reset")}>
                    <Building2 />
                    منظور
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => command("front")}>
                    <Eye />
                    أمامي
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => command("top")}>
                    <Layers3 />
                    علوي
                  </Button>
                </div>
                <div className="model-modes">
                  <Button
                    variant={expanded ? "sceneActive" : "ghost"}
                    size="icon"
                    title="فصل الطوابق"
                    aria-label="فصل الطوابق"
                    aria-pressed={expanded}
                    onClick={() => setExpanded((e) => !e)}
                  >
                    <Layers3 />
                  </Button>
                  <Button
                    variant={isolated ? "sceneActive" : "ghost"}
                    size="icon"
                    title="عزل الطابق المحدد"
                    aria-label="عزل الطابق المحدد"
                    disabled={floor === null}
                    aria-pressed={isolated}
                    onClick={() => setIsolated((i) => !i)}
                  >
                    <Focus />
                  </Button>
                  <Button
                    variant={statusMode ? "sceneActive" : "ghost"}
                    size="icon"
                    title="ألوان حالة الوحدات"
                    aria-label="ألوان حالة الوحدات"
                    aria-pressed={statusMode}
                    onClick={() => setStatusMode((s) => !s)}
                  >
                    <SlidersHorizontal />
                  </Button>
                </div>
              </div>
            </section>
            <aside className="information-panel">
              <section className="detail-section">
                <div className="section-title">
                  <h2>
                    {apartment
                      ? "تفاصيل الوحدة"
                      : facility
                        ? "تفاصيل المرفق"
                        : floor !== null
                          ? floorName(floor)
                          : "ملخص المبنى"}
                  </h2>
                  {selected ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="مسح التحديد"
                      title="مسح التحديد"
                      onClick={() => setSelected(null)}
                    >
                      <X />
                    </Button>
                  ) : (
                    <span className="mini-icon">
                      <Building2 size={18} />
                    </span>
                  )}
                </div>
                {apartment ? (
                  <>
                    <div className="selected-heading">
                      <span className="unit-icon">
                        <Home size={25} />
                      </span>
                      <div>
                        <h3>الشقة {number(Number(apartment.number))}</h3>
                        <p>{floorName(apartment.floor)}</p>
                      </div>
                      <span className={`status-badge status-${apartment.status}`}>
                        {statusLabels[apartment.status]}
                      </span>
                    </div>
                    <div className="unit-specs">
                      <div>
                        <strong>{number(apartment.area)} م²</strong>
                        <span>المساحة</span>
                      </div>
                      <div>
                        <strong>{number(apartment.bedrooms)}</strong>
                        <span>غرف نوم</span>
                      </div>
                      <div>
                        <strong>{number(apartment.bathrooms)}</strong>
                        <span>حمّامات</span>
                      </div>
                    </div>
                    <dl className="detail-list">
                      <Detail label="نوع الوحدة" value="شقة سكنية" />
                      <Detail label="عدد الغرف" value={number(apartment.rooms)} />
                      <Detail label="الشرفة" value={apartment.balcony ? "متوفرة" : "غير متوفرة"} />
                      <Detail
                        label="الأثاث"
                        value={apartment.furnished ? "مفروشة" : "غير مفروشة"}
                      />
                      <Detail
                        label="الإيجار الشهري"
                        value={`${number(apartment.rental.price)} د.أ`}
                      />
                      {apartment.rental.start && (
                        <Detail label="بداية العقد" value={apartment.rental.start} />
                      )}{" "}
                      {apartment.rental.end && (
                        <Detail label="نهاية العقد" value={apartment.rental.end} />
                      )}{" "}
                      {apartment.rental.payment && (
                        <Detail label="حالة الدفع" value={apartment.rental.payment} />
                      )}{" "}
                      {apartment.rental.due && (
                        <Detail label="الدفعة القادمة" value={apartment.rental.due} />
                      )}
                      <Detail label="آخر صيانة" value={apartment.lastMaintenance} />
                    </dl>
                    {requests
                      .filter((r) => r.target === apartment.id)
                      .map((r) => (
                        <MaintenanceRow key={r.id} request={r} editable />
                      ))}
                  </>
                ) : facility ? (
                  <>
                    <div className="selected-heading">
                      <span className="unit-icon">
                        <Layers3 size={25} />
                      </span>
                      <div>
                        <h3>{facility.name}</h3>
                        <p>{facility.category === "shared" ? "مرفق مشترك" : "مرفق خاص"}</p>
                      </div>
                    </div>
                    <p className="facility-description">{facility.description}</p>
                    <div className="facility-status">
                      <ShieldCheck size={16} />
                      {facility.status}
                    </div>
                    {requests
                      .filter((r) => r.target === facility.id)
                      .map((r) => (
                        <MaintenanceRow key={r.id} request={r} editable />
                      ))}
                  </>
                ) : (
                  <>
                    <div className="occupancy-summary">
                      <div>
                        <strong>
                          {number(floorStats.occupancy)}
                          <small>٪</small>
                        </strong>
                        <span>{floor === null ? "نسبة الإشغال الكلية" : "نسبة إشغال الطابق"}</span>
                      </div>
                      <div className="occupancy-ring">
                        <Users size={23} />
                      </div>
                    </div>
                    <div className="occupancy-bar">
                      {statusOptions.map((s) => (
                        <span key={s} className={`status-${s} occupancy-${s}`} />
                      ))}
                    </div>
                    <div className="summary-counts">
                      <span>
                        <i className="status-dot status-occupied" />
                        مؤجرة <b>{number(floorStats.occupied)}</b>
                      </span>
                      <span>
                        <i className="status-dot status-available" />
                        متاحة <b>{number(floorStats.available)}</b>
                      </span>
                      <span>
                        <i className="status-dot status-maintenance" />
                        صيانة <b>{number(floorStats.maintenance)}</b>
                      </span>
                    </div>
                    <dl className="detail-list">
                      <Detail
                        label={floor === null ? "عدد الطوابق" : "وحدات الطابق"}
                        value={floor === null ? "٦ طوابق" : `${number(floorStats.total)} وحدات`}
                      />
                      <Detail label="الدخل الشهري" value={`${number(floorStats.income)} د.أ`} />
                      <Detail label="المصاعد" value="مصعدان" />
                      <Detail label="مواقف السيارات" value="١٦ موقفاً" />
                      <Detail label="عمر المبنى" value="٥ سنوات" />
                      <Detail label="رسوم الخدمات الشهرية" value="٣٥ د.أ / وحدة" />
                    </dl>
                    <Button
                      variant="outline"
                      className="full-button"
                      onClick={() => setView("building")}
                    >
                      معلومات المبنى
                      <ChevronLeft />
                    </Button>
                  </>
                )}
              </section>
              <section className="maintenance-preview">
                <div className="section-title">
                  <h2>طلبات الصيانة</h2>
                  <span className="count-badge">{number(activeRequests.length)}</span>
                  <Button variant="ghost" size="sm" onClick={() => setView("maintenance")}>
                    عرض الكل
                    <ChevronLeft />
                  </Button>
                </div>
                {activeRequests.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="request-link"
                    onClick={() => {
                      select(r.target);
                      setView("maintenance");
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        select(r.target);
                        setView("maintenance");
                      }
                    }}
                  >
                    <MaintenanceRow request={r} />
                  </div>
                ))}
              </section>
              <div className="data-disclaimer">
                <ShieldCheck size={15} />
                <span>جميع البيانات المعروضة توضيحية</span>
              </div>
            </aside>
          </div>
          <section className="lower-section">
            <div className="lower-heading">
              <div className="section-title">
                <h2>
                  {view === "maintenance"
                    ? "إدارة الصيانة"
                    : view === "facilities"
                      ? "مرافق المبنى"
                      : view === "building"
                        ? "معلومات المبنى"
                        : "الوحدات السكنية"}
                </h2>
                <span className="count-badge">
                  {number(
                    view === "maintenance"
                      ? requests.length
                      : view === "facilities"
                        ? building.facilities.length
                        : units.length,
                  )}
                </span>
              </div>
              <div className="section-actions">
                {(view === "overview" || view === "apartments") && (
                  <>
                    <div className="search-field">
                      <Search size={15} />
                      <input
                        aria-label="البحث برقم الشقة"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="ابحث برقم الشقة"
                      />
                    </div>
                    <Button variant="outline" size="sm" onClick={exportUnits}>
                      <ArrowDownLeft />
                      تصدير
                    </Button>
                  </>
                )}
              </div>
            </div>
            {view === "maintenance" ? (
              <>
                <div className="filter-tabs">
                  {(["all", "new", "progress", "pending", "resolved"] as const).map((s) => (
                    <Button
                      key={s}
                      variant={requestFilter === s ? "filterActive" : "ghost"}
                      size="sm"
                      onClick={() => setRequestFilter(s)}
                    >
                      {s === "all" ? "جميع الطلبات" : maintenanceLabels[s]}
                      <span>
                        {number(requests.filter((r) => s === "all" || r.status === s).length)}
                      </span>
                    </Button>
                  ))}
                </div>
                <div className="maintenance-list">
                  {requests
                    .filter((r) => requestFilter === "all" || r.status === requestFilter)
                    .map((r) => (
                      <MaintenanceRow key={r.id} request={r} editable />
                    ))}
                </div>
                <p className="demo-note">تحديثات الصيانة توضيحية وتستمر خلال هذه الجلسة فقط.</p>
              </>
            ) : view === "facilities" ? (
              <div className="facility-grid">
                {building.facilities.map((f) => (
                  <Button
                    key={f.id}
                    variant={selected === f.id ? "facilityActive" : "facility"}
                    onClick={() => select(f.id)}
                  >
                    <span className="facility-icon">
                      {f.id.includes("garden") ? (
                        <Leaf />
                      ) : f.id === "parking" ? (
                        <Car />
                      ) : f.id === "entrance" ? (
                        <DoorOpen />
                      ) : (
                        <Layers3 />
                      )}
                    </span>
                    <span>
                      <strong>{f.name}</strong>
                      <small>
                        {f.category === "shared" ? "مشترك" : "خاص"} · {f.status}
                      </small>
                    </span>
                    <ChevronLeft />
                  </Button>
                ))}
              </div>
            ) : view === "building" ? (
              <div className="building-information">
                <dl className="detail-list">
                  <Detail label="اسم المبنى" value={building.name} />
                  <Detail label="العنوان" value={building.address} />
                  <Detail label="عدد الوحدات" value="٢٤ وحدة سكنية" />
                  <Detail label="عمر المبنى" value="٥ سنوات" />
                  <Detail label="عدد المصاعد" value="٢" />
                  <Detail label="سعة المواقف" value="١٦ سيارة" />
                  <Detail label="رسوم الصيانة المشتركة" value="٣٥ ديناراً شهرياً لكل وحدة" />
                  <Detail
                    label="حالة الصيانة"
                    value={`${number(activeRequests.length)} طلبات مفتوحة · ${number(activeRequests.filter((r) => r.priority === "critical").length)} طلبات عاجلة`}
                  />
                </dl>
                <div>
                  <h3>المرافق المتوفرة</h3>
                  <div className="amenities">
                    {building.facilities.map((f) => (
                      <Button key={f.id} variant="outline" size="sm" onClick={() => select(f.id)}>
                        <Check />
                        {f.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="filter-tabs">
                  <Button
                    variant={filter === "all" ? "filterActive" : "ghost"}
                    size="sm"
                    onClick={() => setFilter("all")}
                  >
                    جميع الوحدات
                    <span>{number(visibleApartments(building, floor, "all").length)}</span>
                  </Button>
                  {statusOptions.map((s) => (
                    <Button
                      key={s}
                      variant={filter === s ? "filterActive" : "ghost"}
                      size="sm"
                      onClick={() => setFilter(s)}
                    >
                      <i className={`status-dot status-${s}`} />
                      {statusLabels[s]}
                      <span>{number(visibleApartments(building, floor, s).length)}</span>
                    </Button>
                  ))}
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>الوحدة السكنية</th>
                        <th>الطابق</th>
                        <th>المساحة</th>
                        <th>الحالة</th>
                        <th>الإيجار الشهري</th>
                        <th>التفاصيل</th>
                      </tr>
                    </thead>
                    <tbody>
                      {units.slice(0, view === "overview" ? 6 : 24).map((a) => (
                        <tr
                          key={a.id}
                          className={selected === a.id ? "selected-row" : ""}
                          onClick={() => select(a.id)}
                        >
                          <td>
                            <span className="table-unit">
                              <Home size={15} />
                              الشقة {number(Number(a.number))}
                            </span>
                          </td>
                          <td>{floorName(a.floor)}</td>
                          <td>{number(a.area)} م²</td>
                          <td>
                            <span className={`status-badge status-${a.status}`}>
                              <i className={`status-dot status-${a.status}`} />
                              {statusLabels[a.status]}
                            </span>
                          </td>
                          <td>
                            {number(a.rental.price)} <span className="muted">د.أ</span>
                          </td>
                          <td>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`تفاصيل الشقة ${a.number}`}
                              title={`تفاصيل الشقة ${a.number}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                select(a.id);
                              }}
                            >
                              <ChevronLeft />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {units.length === 0 && (
                    <div className="empty-state">لا توجد وحدات مطابقة للبحث.</div>
                  )}
                </div>
                {view === "overview" && units.length > 6 && (
                  <Button
                    variant="ghost"
                    className="full-button"
                    onClick={() => setView("apartments")}
                  >
                    عرض جميع الوحدات
                    <ChevronLeft />
                  </Button>
                )}
              </>
            )}
          </section>
          <footer className="page-footer">
            <span>
              مفتاح <i>·</i> إدارة أوضح، قرارات أفضل
            </span>
            <span>
              <span className="live-dot" /> آخر تحديث للبيانات التوضيحية: ٤ ديسمبر ٢٠٢٦
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
function Stat({
  icon: Icon,
  label,
  value,
  detail,
  tone = "foreground",
}: {
  icon: typeof Home;
  label: string;
  value: string;
  detail: string;
  tone?: string;
}) {
  return (
    <div className={`stat-item stat-${tone}`}>
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <div className="stat-bottom">
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </div>
  );
}
