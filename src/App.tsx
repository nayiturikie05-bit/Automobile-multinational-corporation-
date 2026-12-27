import { useEffect, useState } from 'react';
import {
  ALL_ROLES,
  I18N,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_RENTALS,
  LANGUAGES,
  SHIPMENTS,
} from './data/corpData';
import {
  AuditLogEntry,
  CartItem,
  CorporateRole,
  CurrencyCode,
  Employee,
  LanguageCode,
  NavSection,
  OrderRecord,
  RentalBooking,
  ServiceAppointment,
  Shipment,
  SparePart,
  Vehicle,
} from './types/corp';
import { CURRENCY_RATES, generateId } from './lib/format';
import { readStorage, writeStorage } from './lib/storage';
import { OverviewView } from './components/views/OverviewView';
import { MarketplaceView } from './components/views/MarketplaceView';
import { RentalsView } from './components/views/RentalsView';
import { ServicesView } from './components/views/ServicesView';
import { IndustriesLogisticsView } from './components/views/IndustriesLogisticsView';
import { CorporateFinanceHRView } from './components/views/CorporateFinanceHRView';
import { CartDrawer } from './components/CartDrawer';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import {
  Building2,
  Car,
  Factory,
  KeyRound,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Moon,
  ShoppingBag,
  Sun,
  Wrench,
  X,
} from 'lucide-react';

const NAV_ITEMS: Array<{ id: NavSection; labelKey: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', labelKey: 'nav_overview', icon: LayoutDashboard },
  { id: 'marketplace', labelKey: 'nav_marketplace', icon: Car },
  { id: 'rentals', labelKey: 'nav_rentals', icon: KeyRound },
  { id: 'services', labelKey: 'nav_services', icon: Wrench },
  { id: 'industries', labelKey: 'nav_industries', icon: Factory },
  { id: 'corporate', labelKey: 'nav_corporate', icon: Building2 },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => readStorage('ammc_dark', false));
  const [language, setLanguage] = useState<LanguageCode>(() => readStorage('ammc_lang', 'en'));
  const [currency, setCurrency] = useState<CurrencyCode>(() => readStorage('ammc_currency', 'USD'));
  const [activeRole, setActiveRole] = useState<CorporateRole>(() => readStorage('ammc_role', 'CEO'));

  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStorage('ammc_cart', []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readStorage('ammc_orders', []));
  const [bookings, setBookings] = useState<RentalBooking[]>(() =>
    readStorage('ammc_rentals', INITIAL_RENTALS)
  );
  const [appointments, setAppointments] = useState<ServiceAppointment[]>(() =>
    readStorage('ammc_appointments', INITIAL_APPOINTMENTS)
  );
  const [shipments, setShipments] = useState<Shipment[]>(() =>
    readStorage('ammc_shipments', SHIPMENTS)
  );
  const [employees, setEmployees] = useState<Employee[]>(() =>
    readStorage('ammc_employees', INITIAL_EMPLOYEES)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStorage('ammc_audit_logs', INITIAL_AUDIT_LOGS)
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage('ammc_dark', isDark);
  }, [isDark]);

  useEffect(() => writeStorage('ammc_lang', language), [language]);
  useEffect(() => writeStorage('ammc_currency', currency), [currency]);
  useEffect(() => writeStorage('ammc_role', activeRole), [activeRole]);
  useEffect(() => writeStorage('ammc_cart', cartItems), [cartItems]);
  useEffect(() => writeStorage('ammc_orders', orders), [orders]);
  useEffect(() => writeStorage('ammc_rentals', bookings), [bookings]);
  useEffect(() => writeStorage('ammc_appointments', appointments), [appointments]);
  useEffect(() => writeStorage('ammc_shipments', shipments), [shipments]);
  useEffect(() => writeStorage('ammc_employees', employees), [employees]);
  useEffect(() => writeStorage('ammc_audit_logs', auditLogs), [auditLogs]);

  const t = I18N[language];
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const appendAudit = (action: string, scope: string) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    setAuditLogs((prev) => [
      {
        id: generateId('AUD'),
        timestamp: now,
        actor: activeRole === 'CEO' ? 'Nayituriki Emmanuel' : `${activeRole} User`,
        role: activeRole,
        action,
        scope,
      },
      ...prev.slice(0, 19),
    ]);
  };

  const handleAddVehicleToCart = (vehicle: Vehicle) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === vehicle.id);
      if (existing) {
        return prev.map((i) => (i.id === vehicle.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: vehicle.id,
          kind: 'vehicle',
          name: vehicle.name,
          unitPriceUsd: vehicle.priceUsd,
          quantity: 1,
          meta: `${vehicle.modelYear} · ${vehicle.powertrain} · Vehicle Reservation`,
        },
      ];
    });
  };

  const handleAddPartToCart = (part: SparePart) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === part.id);
      if (existing) {
        return prev.map((i) => (i.id === part.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: part.id,
          kind: 'part',
          name: part.name,
          unitPriceUsd: part.priceUsd,
          quantity: 1,
          meta: `${part.sku} · ${part.originHub}`,
        },
      ];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
    appendAudit(`Submitted reservation order ${order.id} (${order.items.length} item(s))`, 'Auto Sales');
  };

  const handleCreateBooking = (booking: RentalBooking) => {
    setBookings((prev) => [booking, ...prev]);
    appendAudit(`Booked ${booking.serviceType}: ${booking.vehicleName} (${booking.days} days)`, 'Auto Mobility');
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b)));
    appendAudit(`Cancelled rental reservation ${id}`, 'Auto Mobility');
  };

  const handleCreateAppointment = (apt: ServiceAppointment) => {
    setAppointments((prev) => [apt, ...prev]);
    appendAudit(`Scheduled ${apt.serviceType} for ${apt.vehicleModel}`, 'Auto Service');
  };

  const handleAdvanceAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextStatus: ServiceAppointment['status'] =
          a.status === 'Scheduled' ? 'In Bay' : 'Completed';
        return { ...a, status: nextStatus };
      })
    );
    appendAudit(`Updated workshop job status for ${id}`, 'Auto Service');
  };

  const handleAddShipment = (shipment: Shipment) => {
    setShipments((prev) => [shipment, ...prev]);
    appendAudit(`Logged shipment manifest ${shipment.trackingCode} (${shipment.cargo})`, 'Auto Logistics');
  };

  const handleAdvanceCustoms = (id: string) => {
    setShipments((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextCustoms: Shipment['customsStatus'] =
          s.customsStatus === 'Pending Docs' ? 'In Review' : 'Cleared';
        const nextTransit: Shipment['transitStatus'] =
          nextCustoms === 'Cleared' ? 'Delivered' : s.transitStatus;
        return { ...s, customsStatus: nextCustoms, transitStatus: nextTransit };
      })
    );
    appendAudit(`Advanced customs clearance for shipment ${id}`, 'Auto Logistics');
  };

  const handleAddEmployee = (emp: Employee) => {
    setEmployees((prev) => [emp, ...prev]);
    appendAudit(`Registered employee ${emp.fullName} (${emp.title})`, 'Human Resources');
  };

  const handleSelectNav = (id: NavSection) => {
    setSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleSelectNav('overview')}
            className="text-left group cursor-pointer"
          >
            <div className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white leading-none">
              AUTO MOBILE
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide mt-1">
              Multinational Corporation
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Corporate Divisions">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                <span className="truncate">{t[item.labelKey]}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Context Controls (Role, Currency, Language) */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <label
              htmlFor="role-select"
              className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
            >
              Active Dashboard Role
            </label>
            <select
              id="role-select"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as CorporateRole)}
              className="w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {ALL_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor="currency-select"
                className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
              >
                Currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-2 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="lang-select"
                className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
              >
                Language
              </label>
              <select
                id="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full px-2 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} · {l.native}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {t.hq_badge}
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="font-display font-bold text-base text-slate-900 dark:text-white">
                AUTO MOBILE
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t[item.labelKey]}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as CorporateRole)}
                aria-label="Select dashboard role"
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {ALL_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select currency"
                  className="w-full px-2 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  aria-label="Select language"
                  className="w-full px-2 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B0F17]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm truncate">
              <span className="font-display font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                AUTO MOBILE
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="text-slate-600 dark:text-slate-400 truncate">
                {t[NAV_ITEMS.find((n) => n.id === section)?.labelKey || 'nav_overview']}
              </span>
              <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeRole}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{t.cart}</span>
              <span className="font-mono tabular-nums">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>{t.ask_ai}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {section === 'overview' && (
            <OverviewView
              activeRole={activeRole}
              currency={currency}
              isDark={isDark}
              onNavigate={handleSelectNav}
              totalBookings={bookings.length}
              totalAppointments={appointments.length}
              totalOrders={orders.length}
              staffCount={employees.length}
            />
          )}

          {section === 'marketplace' && (
            <MarketplaceView
              currency={currency}
              onAddVehicleToCart={handleAddVehicleToCart}
            />
          )}

          {section === 'rentals' && (
            <RentalsView
              currency={currency}
              bookings={bookings}
              onCreateBooking={handleCreateBooking}
              onCancelBooking={handleCancelBooking}
            />
          )}

          {section === 'services' && (
            <ServicesView
              currency={currency}
              appointments={appointments}
              onCreateAppointment={handleCreateAppointment}
              onAdvanceAppointmentStatus={handleAdvanceAppointment}
              onAddPartToCart={handleAddPartToCart}
            />
          )}

          {section === 'industries' && (
            <IndustriesLogisticsView
              isDark={isDark}
              shipments={shipments}
              onAddShipment={handleAddShipment}
              onAdvanceCustoms={handleAdvanceCustoms}
            />
          )}

          {section === 'corporate' && (
            <CorporateFinanceHRView
              currency={currency}
              isDark={isDark}
              employees={employees}
              auditLogs={auditLogs}
              onAddEmployee={handleAddEmployee}
            />
          )}
        </main>

        {/* Quiet Corporate Footer */}
        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-5 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              © 2026 AUTO MOBILE MULTINATIONAL CORPORATION · {t.founder_line}
            </div>
            <div>
              {t.tagline} · Local-only storage active
            </div>
          </div>
        </footer>
      </div>

      {/* Drawers */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        currency={currency}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onCheckout={handleCheckout}
      />

      <AIAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        language={language}
        activeRole={activeRole}
        currency={currency}
      />
    </div>
  );
}
