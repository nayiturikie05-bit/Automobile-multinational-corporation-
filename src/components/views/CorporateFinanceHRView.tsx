import { FormEvent, useState } from 'react';
import {
  BOARD_MEMBERS,
  FIVE_YEAR_FORECAST,
  IMPLEMENTATION_BUDGET_TIERS,
  INVESTOR_ROUNDS,
  REGIONAL_HUBS,
} from '../../data/corpData';
import { AuditLogEntry, CurrencyCode, Employee } from '../../types/corp';
import { CURRENCY_RATES, formatMoney, generateId } from '../../lib/format';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, ShieldCheck, X } from 'lucide-react';

interface CorporateFinanceHRViewProps {
  currency: CurrencyCode;
  isDark: boolean;
  employees: Employee[];
  auditLogs: AuditLogEntry[];
  onAddEmployee: (emp: Employee) => void;
}

type SubTab = 'governance' | 'finance' | 'hr';

export function CorporateFinanceHRView({
  currency,
  isDark,
  employees,
  auditLogs,
  onAddEmployee,
}: CorporateFinanceHRViewProps) {
  const [activeTab, setActiveTab] = useState<SubTab>('governance');
  const [showAddEmp, setShowAddEmp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<Employee['department']>('Engineering');
  const [branch, setBranch] = useState(REGIONAL_HUBS[0].name);
  const [salaryUsd, setSalaryUsd] = useState(3200);

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const monthlyPayrollUsd = employees.reduce((sum, e) => sum + e.salaryMonthlyUsd, 0);
  const avgAttendance =
    employees.length > 0
      ? (employees.reduce((sum, e) => sum + e.attendancePct, 0) / employees.length).toFixed(1)
      : '0';

  const handleAddEmployee = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !title.trim()) return;
    const hub = REGIONAL_HUBS.find((h) => h.name === branch);
    onAddEmployee({
      id: generateId('EMP'),
      fullName: fullName.trim(),
      title: title.trim(),
      department,
      branch,
      region: hub?.region || 'Africa HQ',
      salaryMonthlyUsd: Math.max(400, Number(salaryUsd) || 1200),
      attendancePct: 100,
      contractType: 'Full-Time',
      status: 'Active',
    });
    setFullName('');
    setTitle('');
    setShowAddEmp(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Corporate Headquarters · Governance, Finance &amp; People
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            Corporate Administration
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Board governance, subsidiary oversight, five-year investor forecast, multi-currency FX rates, and international HR roster.
          </p>
        </div>

        {/* Clean segmented tabs */}
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 self-start">
          {(
            [
              { id: 'governance', label: 'Governance & Audit' },
              { id: 'finance', label: 'Finance & Investors' },
              { id: 'hr', label: 'Human Resources' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* GOVERNANCE TAB */}
      {activeTab === 'governance' && (
        <div className="space-y-6">
          {/* Board of Directors */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Board of Directors &amp; Leadership
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Executive oversight across Africa, Europe, Asia, and Americas headquarters
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
              {BOARD_MEMBERS.map((member) => (
                <div key={member.id} className="p-5 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {member.tenureYears} yrs
                    </span>
                  </div>
                  <div className="text-xs font-medium text-blue-700 dark:text-blue-400 mt-0.5">
                    {member.position}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    {member.focus} · {member.region}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Regional Subsidiaries */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Country Offices &amp; Subsidiaries
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Hub / Subsidiary</th>
                    <th className="py-3 px-4 font-medium">Country Manager</th>
                    <th className="py-3 px-4 font-medium text-right">Tax Rate</th>
                    <th className="py-3 px-4 font-medium text-right">Fleet</th>
                    <th className="py-3 px-4 font-medium text-right">Annual Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {REGIONAL_HUBS.map((hub) => (
                    <tr key={hub.id}>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{hub.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {hub.roleTitle} · {hub.city}, {hub.country}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{hub.managerName}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {hub.taxRatePct}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {hub.activeFleet}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {formatMoney(hub.annualRevenueUsdM * 1_000_000, currency, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Corporate Security &amp; Governance Audit Log
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {auditLogs.map((log) => (
                <div key={log.id} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <div className="text-slate-900 dark:text-slate-100">{log.action}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {log.actor} · {log.role} · {log.scope}
                    </div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FINANCE & INVESTORS TAB */}
      {activeTab === 'finance' && (
        <div className="space-y-6">
          {/* 5-Year Financial Forecast */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Five-Year Financial Forecast (2026–2030)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Consolidated revenue, EBITDA, and industrial CapEx projections (USD millions)
                </p>
              </div>
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Projected 3.4x growth horizon
              </span>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={FIVE_YEAR_FORECAST} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="year" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} unit="M" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="revenue" name="Revenue ($M)" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ebitda" name="EBITDA ($M)" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="capex" name="CapEx ($M)" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Investor Rounds */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INVESTOR_ROUNDS.map((round) => {
              const pct = Math.min(100, Math.round((round.committedUsdM / round.targetUsdM) * 100));
              return (
                <div
                  key={round.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">{round.division}</span>
                      <span
                        className={`font-medium ${
                          round.status === 'Oversubscribed'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-blue-700 dark:text-blue-400'
                        }`}
                      >
                        {round.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                      {round.title}
                    </h3>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-500 dark:text-slate-400">Committed</span>
                        <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {formatMoney(round.committedUsdM * 1_000_000, currency, true)} /{' '}
                          {formatMoney(round.targetUsdM * 1_000_000, currency, true)}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Target IRR ({round.horizonYears} yrs)</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                      {round.projectedIrrPct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Implementation Budget Estimates + FX Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Phased Implementation Budget (Planning Estimates)
                </h2>
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {IMPLEMENTATION_BUDGET_TIERS.map((tier) => (
                    <tr key={tier.stage}>
                      <td className="py-3.5 px-6">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{tier.stage}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{tier.scope}</div>
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tier.budgetRwf}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Reference FX Rates (per 1 USD)
                </h2>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                  <div key={code} className="px-6 py-3 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{code}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
                        {CURRENCY_RATES[code].label}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {CURRENCY_RATES[code].rate.toLocaleString('en-US')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HUMAN RESOURCES TAB */}
      {activeTab === 'hr' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Rostered Key Personnel</div>
              <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {employees.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Monthly Leadership Payroll</div>
              <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {formatMoney(monthlyPayrollUsd, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Avg Attendance Rate</div>
              <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {avgAttendance}%
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              International Staff Directory
            </h2>
            <button
              type="button"
              onClick={() => setShowAddEmp((prev) => !prev)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showAddEmp ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showAddEmp ? 'Close' : 'Register Employee'}</span>
            </button>
          </div>

          {showAddEmp && (
            <form
              onSubmit={handleAddEmployee}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Job title"
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as Employee['department'])}
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {(['Executive', 'Sales', 'Engineering', 'Workshop', 'Logistics', 'Finance', 'HR'] as const).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {REGIONAL_HUBS.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.city}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={400}
                value={salaryUsd}
                onChange={(e) => setSalaryUsd(Number(e.target.value) || 1200)}
                placeholder="Salary USD"
                className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
              >
                Save Staff
              </button>
            </form>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Employee</th>
                    <th className="py-3 px-4 font-medium">Department</th>
                    <th className="py-3 px-4 font-medium">Branch</th>
                    <th className="py-3 px-4 font-medium text-right">Attendance</th>
                    <th className="py-3 px-4 font-medium text-right">Monthly Pay</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{emp.fullName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{emp.title}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">{emp.department}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        <div>{emp.branch}</div>
                        <div className="text-slate-400">{emp.region}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {emp.attendancePct}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {formatMoney(emp.salaryMonthlyUsd, currency)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            emp.status === 'Active'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
