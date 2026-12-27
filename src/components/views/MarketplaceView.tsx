import { useMemo, useState } from 'react';
import { REGIONAL_HUBS, VEHICLES } from '../../data/corpData';
import { CurrencyCode, Vehicle, VehicleCategory } from '../../types/corp';
import { formatMoney } from '../../lib/format';
import { AppImage } from '../AppImage';
import { Search, ShoppingBag, Scale, X, CheckCircle2 } from 'lucide-react';

interface MarketplaceViewProps {
  currency: CurrencyCode;
  onAddVehicleToCart: (vehicle: Vehicle) => void;
}

const CATEGORIES: Array<'All' | VehicleCategory> = [
  'All',
  'Luxury',
  'Electric & Hybrid',
  'Commercial Trucks',
  'SUV & Sedan',
  'Motorcycles',
];

export function MarketplaceView({ currency, onAddVehicleToCart }: MarketplaceViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | VehicleCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<'All' | 'New' | 'Certified Used'>('All');
  const [compareVehicle, setCompareVehicle] = useState<Vehicle | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    return VEHICLES.filter((v) => {
      if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
      if (conditionFilter !== 'All' && v.condition !== conditionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          v.make.toLowerCase().includes(q) ||
          v.powertrain.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, conditionFilter, searchQuery]);

  const branchName = (branchId: string) =>
    REGIONAL_HUBS.find((h) => h.id === branchId)?.city || 'Kigali';

  const handleReserve = (v: Vehicle) => {
    onAddVehicleToCart(v);
    setAddedFeedbackId(v.id);
    window.setTimeout(() => setAddedFeedbackId((cur) => (cur === v.id ? null : cur)), 1400);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Auto Sales Division · Global Marketplace
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            Vehicle Sales &amp; Reservations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse new and certified pre-owned models with real-time multi-currency pricing and import/export valuation bands.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search model, EV, truck..."
              aria-label="Search vehicles"
              className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 w-full sm:w-64"
            />
          </div>
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as 'All' | 'New' | 'Certified Used')}
            aria-label="Filter by condition"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="All">All Conditions</option>
            <option value="New">New Only</option>
            <option value="Certified Used">Certified Used</option>
          </select>
        </div>
      </div>

      {/* Category Segmented Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No vehicles match your current filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setConditionFilter('All');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => {
            const isAdded = addedFeedbackId === vehicle.id;
            return (
              <article
                key={vehicle.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <AppImage
                    src={vehicle.image}
                    alt={`${vehicle.modelYear} ${vehicle.name}`}
                    className="w-full h-full object-cover"
                    fallbackLabel={vehicle.name}
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {vehicle.category} · {vehicle.condition}
                      </span>
                      <span className="font-mono tabular-nums">{vehicle.stockCount} in stock</span>
                    </div>

                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                      {vehicle.name}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {vehicle.modelYear} · {vehicle.powertrain} · {vehicle.rangeOrEngine}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Hub: {branchName(vehicle.branchId)} · {vehicle.transmission}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-baseline justify-between gap-2 mb-3.5">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Purchase Price</div>
                        <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {formatMoney(vehicle.priceUsd, currency)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-500 dark:text-slate-400">Daily Lease</div>
                        <div className="text-sm font-medium font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {formatMoney(vehicle.dailyRentUsd, currency)}/day
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCompareVehicle(vehicle)}
                        className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>Valuation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReserve(vehicle)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-700 text-white'
                            : 'bg-blue-700 hover:bg-blue-800 text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Reserve</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Vehicle Valuation & Spec Comparator Modal */}
      {compareVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setCompareVehicle(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  Market Valuation &amp; Import Estimate
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {compareVehicle.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareVehicle(null)}
                aria-label="Close valuation modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Low Estimate</div>
                  <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {formatMoney(compareVehicle.valuationLowUsd, currency)}
                  </div>
                </div>
                <div className="rounded-lg border border-blue-600/40 bg-blue-50/50 dark:bg-blue-950/30 p-3">
                  <div className="text-[11px] text-blue-700 dark:text-blue-400">Listed Price</div>
                  <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {formatMoney(compareVehicle.priceUsd, currency)}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">High Estimate</div>
                  <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {formatMoney(compareVehicle.valuationHighUsd, currency)}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">VIN Prefix</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100">{compareVehicle.vinPrefix}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Powertrain</span>
                  <span className="text-slate-900 dark:text-slate-100">{compareVehicle.powertrain}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Specification</span>
                  <span className="text-slate-900 dark:text-slate-100">{compareVehicle.rangeOrEngine}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Est. Import Freight &amp; Inspection</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(compareVehicle.priceUsd * 0.06, currency)}
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">Warranty Coverage</span>
                  <span className="text-slate-900 dark:text-slate-100">5 Years / 150,000 km</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCompareVehicle(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleReserve(compareVehicle);
                  setCompareVehicle(null);
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
              >
                Add Reservation to Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
