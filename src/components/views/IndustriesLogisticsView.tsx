import { FormEvent, useState } from 'react';
import { MANUFACTURING_IMAGE, MANUFACTURING_LINES, TRUCK_IMAGE } from '../../data/corpData';
import { Shipment } from '../../types/corp';
import { formatDateShort, generateId } from '../../lib/format';
import { AppImage } from '../AppImage';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, X } from 'lucide-react';

interface IndustriesLogisticsViewProps {
  isDark: boolean;
  shipments: Shipment[];
  onAddShipment: (shipment: Shipment) => void;
  onAdvanceCustoms: (id: string) => void;
}

export function IndustriesLogisticsView({
  isDark,
  shipments,
  onAddShipment,
  onAdvanceCustoms,
}: IndustriesLogisticsViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [cargo, setCargo] = useState('');
  const [units, setUnits] = useState(10);
  const [origin, setOrigin] = useState('Yokohama, JP');
  const [destination, setDestination] = useState('Kigali HQ');
  const [mode, setMode] = useState<Shipment['mode']>('Sea Freight');
  const [carrier, setCarrier] = useState('AMMC Fleet Logistics');
  const [eta, setEta] = useState('2027-01-12');

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const capacityChartData = MANUFACTURING_LINES.map((line) => ({
    name: line.plantName.split(' ').slice(0, 2).join(' '),
    output: line.currentOutput,
    capacity: line.dailyCapacity,
  }));

  const handleSubmitShipment = (e: FormEvent) => {
    e.preventDefault();
    if (!cargo.trim()) return;
    onAddShipment({
      id: generateId('SHP'),
      trackingCode: `AMMC-2026-${Math.floor(8850 + Math.random() * 999)}`,
      cargo: cargo.trim(),
      units: Math.max(1, units),
      origin: origin.trim(),
      destination: destination.trim(),
      mode,
      customsStatus: 'Pending Docs',
      transitStatus: 'In Transit',
      eta,
      carrier: carrier.trim() || 'AMMC Fleet Logistics',
    });
    setCargo('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-10">
      {/* Manufacturing & Industrial Division */}
      <section className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[240px]">
            <AppImage
              src={MANUFACTURING_IMAGE}
              alt="AMMC Automated EV Assembly Line"
              className="w-full h-full object-cover"
              fallbackLabel="Manufacturing & EV Assembly"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Auto Industries Division · Manufacturing
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              Assembly, EV Battery &amp; Logistics
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Monitor regional vehicle assembly lines, EV battery pack production partnerships, and international shipping corridors connecting Europe, Asia, and Africa to Kigali HQ.
            </p>
            <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  131/147
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Daily units / cap</div>
              </div>
              <div>
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  98.7%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Avg QA pass rate</div>
              </div>
              <div>
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  4
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Active plants</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Plants Table */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Factory &amp; Assembly Line Operations
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Facility</th>
                    <th className="py-3 px-4 font-medium text-right">Output</th>
                    <th className="py-3 px-4 font-medium text-right">QA Pass</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {MANUFACTURING_LINES.map((line) => (
                    <tr key={line.id}>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{line.plantName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {line.location} · {line.focus}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {line.currentOutput} / {line.dailyCapacity}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {line.qaPassRatePct}%
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            line.status === 'Operating'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : line.status === 'Ramp-Up'
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {line.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Daily Output vs Capacity Chart */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Daily Production vs. Capacity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
              Units completed per shift against installed line capacity
            </p>
            <div className="h-[240px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={capacityChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="capacity" name="Daily Capacity" fill={isDark ? '#334155' : '#CBD5E1'} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="output" name="Current Output" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Transport & Logistics Division */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Auto Logistics Division · Freight &amp; Customs
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              International Vehicle &amp; Cargo Tracking
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showAddForm ? 'Close Form' : 'Log Shipment'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSubmitShipment}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <input
              type="text"
              required
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              placeholder="Cargo description (e.g., 12 EV SUVs)"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <input
              type="number"
              min={1}
              value={units}
              onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
              placeholder="Units"
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Origin port / city"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination hub"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Shipment['mode'])}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="Sea Freight">Sea Freight</option>
              <option value="Air Cargo">Air Cargo</option>
              <option value="Road Convoy">Road Convoy</option>
            </select>
            <input
              type="text"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              placeholder="Carrier"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <input
              type="date"
              value={eta}
              onChange={(e) => setEta(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              Save Manifest
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Manifest / Cargo</th>
                    <th className="py-3 px-4 font-medium">Route</th>
                    <th className="py-3 px-4 font-medium">Mode &amp; ETA</th>
                    <th className="py-3 px-4 font-medium">Customs</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {shipments.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {s.trackingCode}
                        </div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">{s.cargo}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {s.units} units · {s.carrier}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                        <div>{s.origin}</div>
                        <div className="text-slate-400">→ {s.destination}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <div className="text-slate-800 dark:text-slate-200">{s.mode}</div>
                        <div className="text-slate-500 dark:text-slate-400">ETA {formatDateShort(s.eta)}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div
                          className={`text-xs font-medium ${
                            s.customsStatus === 'Cleared'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : s.customsStatus === 'In Review'
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {s.customsStatus}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{s.transitStatus}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {s.customsStatus !== 'Cleared' ? (
                          <button
                            type="button"
                            onClick={() => onAdvanceCustoms(s.id)}
                            className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Update Customs
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <AppImage
                src={TRUCK_IMAGE}
                alt="AMMC Heavy Electric Cargo Logistics Truck"
                className="w-full h-full object-cover"
                fallbackLabel="Freight Corridor"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  East–West Logistics Corridor
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Consent-based fleet GPS routing connects Mombasa, Kigali SEZ, Nairobi, and Lagos distribution depots.
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                96.4% on-time port handover
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
