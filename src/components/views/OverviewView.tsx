import {
  DIVISION_MIX,
  HERO_HQ_IMAGE,
  MANUFACTURING_IMAGE,
  REGIONAL_HUBS,
  REVENUE_MONTHLY_DATA,
  ROLE_CONTEXT,
  SEDAN_IMAGE,
  SUV_IMAGE,
  TRUCK_IMAGE,
  WORKSHOP_IMAGE,
} from '../../data/corpData';
import { CorporateRole, CurrencyCode, NavSection } from '../../types/corp';
import { formatMoney } from '../../lib/format';
import { AppImage } from '../AppImage';
import { GlobalHubMap } from '../GlobalHubMap';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';

interface OverviewViewProps {
  activeRole: CorporateRole;
  currency: CurrencyCode;
  isDark: boolean;
  onNavigate: (section: NavSection) => void;
  totalBookings: number;
  totalAppointments: number;
  totalOrders: number;
  staffCount: number;
}

export function OverviewView({
  activeRole,
  currency,
  isDark,
  onNavigate,
  totalBookings,
  totalAppointments,
  totalOrders,
  staffCount,
}: OverviewViewProps) {
  const roleInfo = ROLE_CONTEXT[activeRole];
  const totalRevenueUsd = REGIONAL_HUBS.reduce((sum, h) => sum + h.annualRevenueUsdM, 0) * 1_000_000;
  const totalFleet = REGIONAL_HUBS.reduce((sum, h) => sum + h.activeFleet, 0);
  const totalCorporateStaff = REGIONAL_HUBS.reduce((sum, h) => sum + h.staffCount, 0) + (staffCount - 8);

  const divisions: Array<{
    title: string;
    description: string;
    target: NavSection;
    image: string;
    metric: string;
  }> = [
    {
      title: 'Auto Sales Division',
      description: 'New, certified used, luxury, EV, commercial trucks, and motorcycles across global dealerships.',
      target: 'marketplace',
      image: SEDAN_IMAGE,
      metric: '48% revenue share',
    },
    {
      title: 'Auto Mobility Division',
      description: 'Short-term rentals, corporate leasing, airport transfers, and luxury chauffeur fleets.',
      target: 'rentals',
      image: SUV_IMAGE,
      metric: `${totalBookings} active bookings`,
    },
    {
      title: 'Auto Service Division',
      description: 'Mechanical workshops, EV diagnostics, inspections, roadside dispatch, and genuine spare parts.',
      target: 'services',
      image: WORKSHOP_IMAGE,
      metric: `${totalAppointments} workshop jobs`,
    },
    {
      title: 'Auto Industries Division',
      description: 'EV assembly, battery partnerships, component manufacturing, and automated quality assurance.',
      target: 'industries',
      image: MANUFACTURING_IMAGE,
      metric: '98.7% avg QA pass',
    },
    {
      title: 'Auto Logistics Division',
      description: 'International RoRo shipping, air freight, customs clearance, and distribution corridors.',
      target: 'industries',
      image: TRUCK_IMAGE,
      metric: '4 active corridors',
    },
  ];

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  return (
    <div className="space-y-8">
      {/* Executive Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[300px] lg:min-h-[340px] flex items-end">
        <AppImage
          src={HERO_HQ_IMAGE}
          alt="AUTO MOBILE MULTINATIONAL CORPORATION Global Headquarters in Kigali, Rwanda"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackLabel="Kigali Global Headquarters"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />

        <div className="relative z-10 w-full p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-blue-300 tracking-wide">
              {roleInfo.greeting} · Global HQ, Kigali, Rwanda
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mt-2 leading-tight [text-wrap:balance]">
              Driving the world. Connecting the future.
            </h1>
            <p className="text-sm sm:text-base text-slate-200 mt-3 max-w-xl leading-relaxed">
              {roleInfo.focus} Directed by Founder &amp; Project Director Nayituriki Emmanuel across Africa, Europe, Asia, and the Americas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="px-5 py-2.5 text-sm font-medium text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('corporate')}
              className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900/70 border border-white/25 rounded-lg hover:bg-slate-900/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Governance &amp; Investor Desk
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Consolidated KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Consolidated Annual Revenue</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {formatMoney(totalRevenueUsd, currency, true)}
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1.5 font-medium">
            +24.6% YoY · FY 2026
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Global Active Fleet</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {totalFleet.toLocaleString('en-US')}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            6 hubs · Sales, rental &amp; logistics
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">International Workforce</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {totalCorporateStaff.toLocaleString('en-US')}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Rwanda HQ &amp; 5 subsidiaries
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Saved Platform Activity</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {totalBookings + totalAppointments + totalOrders}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            {totalOrders} orders · {totalBookings} rentals · {totalAppointments} service
          </div>
        </div>
      </section>

      {/* Financial & Divisional Analytics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Monthly Revenue Trend by Division
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                H2 2026 consolidated performance (USD millions base)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block" />
                Rentals
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                Logistics
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_MONTHLY_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rentalsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} unit="M" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="sales" name="Vehicle Sales ($M)" stroke="#2563EB" strokeWidth={2} fill="url(#salesFill)" />
                <Area type="monotone" dataKey="rentals" name="Rentals & Leasing ($M)" stroke="#D97706" strokeWidth={2} fill="url(#rentalsFill)" />
                <Area type="monotone" dataKey="logistics" name="Logistics ($M)" stroke="#059669" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Revenue Mix by Division
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            Share of consolidated group turnover (%)
          </p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DIVISION_MIX} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={126}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="share" name="Share (%)" fill="#1D4ED8" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Interactive Global Operations Map */}
      <section>
        <GlobalHubMap currency={currency} />
      </section>

      {/* Five Corporate Divisions */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Five Corporate Divisions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Integrated international value chain expanding from Rwanda worldwide
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {divisions.map((div) => (
            <button
              key={div.title}
              type="button"
              onClick={() => onNavigate(div.target)}
              className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <AppImage
                  src={div.image}
                  alt={div.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  fallbackLabel={div.title}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{div.metric}</div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {div.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {div.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
                  <span>Open division workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
