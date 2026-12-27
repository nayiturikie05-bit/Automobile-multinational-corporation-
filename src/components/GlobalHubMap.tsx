import { useState } from 'react';
import { REGIONAL_HUBS } from '../data/corpData';
import { CurrencyCode, RegionalHub } from '../types/corp';
import { formatMoney } from '../lib/format';
import { MapPin, Users, Truck, Building2 } from 'lucide-react';

interface GlobalHubMapProps {
  currency: CurrencyCode;
}

const CORRIDORS: Array<{ from: string; to: string }> = [
  { from: 'kigali-hq', to: 'nairobi-hub' },
  { from: 'kigali-hq', to: 'lagos-hub' },
  { from: 'kigali-hq', to: 'munich-hub' },
  { from: 'munich-hub', to: 'newyork-hub' },
  { from: 'tokyo-hub', to: 'nairobi-hub' },
  { from: 'tokyo-hub', to: 'kigali-hq' },
];

export function GlobalHubMap({ currency }: GlobalHubMapProps) {
  const [selectedHubId, setSelectedHubId] = useState<string>('kigali-hq');
  const selectedHub: RegionalHub =
    REGIONAL_HUBS.find((h) => h.id === selectedHubId) || REGIONAL_HUBS[0];

  const findHub = (id: string) => REGIONAL_HUBS.find((h) => h.id === id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive SVG Global Network Map */}
      <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Global Headquarters &amp; Regional Network
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select a hub node to inspect fleet allocation, staff, and subsidiary metrics
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>6 active hubs</span>
            <span aria-hidden="true">·</span>
            <span>4 continents</span>
          </div>
        </div>

        <div className="relative w-full aspect-[16/8.2] bg-slate-50 dark:bg-[#0E1420] overflow-hidden">
          <svg
            viewBox="0 0 1000 500"
            className="w-full h-full"
            role="img"
            aria-label="Global operations network map centered on Kigali Rwanda HQ"
          >
            {/* Subtle latitude/longitude grid */}
            <g className="stroke-slate-200/70 dark:stroke-slate-800/80" strokeWidth="1">
              {[100, 200, 300, 400].map((y) => (
                <line key={`h-${y}`} x1="0" y1={y} x2="1000" y2={y} strokeDasharray="3 5" />
              ))}
              {[200, 400, 600, 800].map((x) => (
                <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="500" strokeDasharray="3 5" />
              ))}
            </g>

            {/* Stylized world continents (clean editorial silhouettes) */}
            <g className="fill-slate-200/80 dark:fill-slate-800/90 stroke-slate-300/80 dark:stroke-slate-700/60" strokeWidth="0.8">
              {/* North America */}
              <path d="M90,95 L235,85 L295,120 L275,180 L235,215 L205,235 L180,220 L155,190 L115,175 L82,135 Z" />
              {/* South America */}
              <path d="M235,250 L295,255 L340,305 L315,380 L275,435 L250,420 L240,350 L225,295 Z" />
              {/* Europe */}
              <path d="M460,92 L555,82 L595,112 L585,160 L540,175 L490,170 L465,148 Z" />
              {/* Africa */}
              <path d="M465,192 L545,185 L605,212 L630,260 L608,335 L568,405 L532,395 L505,330 L470,275 L452,235 Z" />
              {/* Asia */}
              <path d="M595,95 L795,88 L885,130 L895,195 L845,230 L785,250 L725,245 L670,220 L625,188 L595,152 Z" />
              {/* Australia */}
              <path d="M775,320 L865,318 L890,365 L855,405 L790,398 L765,360 Z" />
              {/* Japan */}
              <path d="M852,158 L874,152 L878,185 L858,196 Z" />
              {/* UK */}
              <path d="M462,118 L478,112 L482,132 L465,135 Z" />
            </g>

            {/* Trade & shipping corridors */}
            <g fill="none">
              {CORRIDORS.map((c) => {
                const a = findHub(c.from);
                const b = findHub(c.to);
                if (!a || !b) return null;
                const x1 = a.mapX * 10;
                const y1 = a.mapY * 5;
                const x2 = b.mapX * 10;
                const y2 = b.mapY * 5;
                const cx = (x1 + x2) / 2;
                const cy = Math.min(y1, y2) - Math.hypot(x2 - x1, y2 - y1) * 0.14;
                const highlighted =
                  selectedHubId === c.from || selectedHubId === c.to;

                return (
                  <path
                    key={`${c.from}-${c.to}`}
                    d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                    stroke={highlighted ? '#2563EB' : '#94A3B8'}
                    strokeOpacity={highlighted ? 0.85 : 0.4}
                    strokeWidth={highlighted ? 2.2 : 1.3}
                    strokeDasharray={highlighted ? undefined : '4 4'}
                  />
                );
              })}
            </g>

            {/* Hub Nodes */}
            {REGIONAL_HUBS.map((hub) => {
              const x = hub.mapX * 10;
              const y = hub.mapY * 5;
              const isSelected = hub.id === selectedHubId;
              const isHq = hub.roleTitle === 'Global HQ';

              return (
                <g
                  key={hub.id}
                  onClick={() => setSelectedHubId(hub.id)}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${hub.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedHubId(hub.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r={18}
                      className="fill-blue-600/15 dark:fill-blue-400/20 stroke-blue-600/50 dark:stroke-blue-400/60"
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isHq ? 7.5 : 6}
                    className={
                      isSelected
                        ? 'fill-blue-700 dark:fill-blue-400 stroke-white dark:stroke-slate-900'
                        : isHq
                          ? 'fill-amber-600 dark:fill-amber-500 stroke-white dark:stroke-slate-900'
                          : 'fill-slate-700 dark:fill-slate-300 stroke-white dark:stroke-slate-900'
                    }
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + (hub.id === 'nairobi-hub' ? 20 : -14)}
                    textAnchor="middle"
                    className="fill-slate-800 dark:fill-slate-200 text-[12px] font-medium select-none"
                  >
                    {hub.city}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Quick hub selector bar */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
          {REGIONAL_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => setSelectedHubId(hub.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedHubId === hub.id
                  ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {hub.city}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Hub Details Panel */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
        <div>
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            {selectedHub.roleTitle} · {selectedHub.region}
          </div>
          <h4 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            {selectedHub.name}
          </h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              {selectedHub.city}, {selectedHub.country}
            </span>
          </p>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Annual Revenue</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {formatMoney(selectedHub.annualRevenueUsdM * 1_000_000, currency, true)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Corp Tax Rate</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedHub.taxRatePct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" />
                <span>Active Fleet</span>
              </div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedHub.activeFleet} units
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>Staff Count</span>
              </div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedHub.staffCount}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>Licensed Facilities</span>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {selectedHub.facilities.map((fac) => (
                <li key={fac} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80 last:border-0">
                  <span>{fac}</span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Active</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">Director / Manager</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {selectedHub.managerName}
          </span>
        </div>
      </div>
    </div>
  );
}
