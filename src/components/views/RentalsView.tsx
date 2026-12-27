import { FormEvent, useState } from 'react';
import { REGIONAL_HUBS, VEHICLES } from '../../data/corpData';
import { CurrencyCode, RentalBooking } from '../../types/corp';
import { formatDateShort, formatMoney, generateId } from '../../lib/format';
import { Calendar, CheckCircle2, XCircle } from 'lucide-react';

interface RentalsViewProps {
  currency: CurrencyCode;
  bookings: RentalBooking[];
  onCreateBooking: (booking: RentalBooking) => void;
  onCancelBooking: (id: string) => void;
}

const SERVICE_TYPES: RentalBooking['serviceType'][] = [
  'Short-Term Rental',
  'Corporate Leasing',
  'Airport Transfer',
  'Luxury Chauffeur',
];

export function RentalsView({
  currency,
  bookings,
  onCreateBooking,
  onCancelBooking,
}: RentalsViewProps) {
  const [vehicleId, setVehicleId] = useState(VEHICLES[0].id);
  const [serviceType, setServiceType] = useState<RentalBooking['serviceType']>('Short-Term Rental');
  const [branch, setBranch] = useState(REGIONAL_HUBS[0].name);
  const [pickupDate, setPickupDate] = useState('2026-12-23');
  const [days, setDays] = useState(3);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const selectedVehicle = VEHICLES.find((v) => v.id === vehicleId) || VEHICLES[0];
  const serviceMultiplier =
    serviceType === 'Luxury Chauffeur' ? 1.35 : serviceType === 'Airport Transfer' ? 0.65 : 1;
  const estimatedTotalUsd = Math.round(selectedVehicle.dailyRentUsd * Math.max(1, days) * serviceMultiplier);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg('Please enter customer name and email address.');
      return;
    }
    setErrorMsg('');

    const booking: RentalBooking = {
      id: generateId('RNT'),
      vehicleId: selectedVehicle.id,
      vehicleName: selectedVehicle.name,
      serviceType,
      branch,
      pickupDate,
      days: Math.max(1, days),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      totalUsd: estimatedTotalUsd,
      status: 'Confirmed',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onCreateBooking(booking);
    setCustomerName('');
    setCustomerEmail('');
    setSavedNotice(`Booking ${booking.id} confirmed for ${booking.vehicleName}.`);
    window.setTimeout(() => setSavedNotice(''), 4000);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
          Auto Mobility Division · Rentals &amp; Leasing
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
          Fleet Rental &amp; Corporate Leasing
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Book short-term rentals, executive airport services, chauffeur mobility, or long-term corporate leases across regional hubs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            New Reservation Request
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Service Plan
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value as RentalBooking['serviceType'])}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {SERVICE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Select Vehicle
            </label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {formatMoney(v.dailyRentUsd, currency)}/day
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Pickup Hub
            </label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {REGIONAL_HUBS.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Pickup Date
              </label>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Duration (Days)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Client / Organization Name
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g., Kigali Convention Partners"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="fleet@organization.com"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
          )}
          {savedNotice && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{savedNotice}</span>
            </p>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Estimated Total</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatMoney(estimatedTotalUsd, currency)}
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Confirm Booking
            </button>
          </div>
        </form>

        {/* Active Bookings Table */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Active &amp; Recent Fleet Reservations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Saved locally across sessions on this device
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {bookings.length} records
            </span>
          </div>

          {bookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No fleet bookings recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-medium">Reference / Vehicle</th>
                    <th className="py-3 px-4 font-medium">Plan &amp; Hub</th>
                    <th className="py-3 px-4 font-medium">Pickup</th>
                    <th className="py-3 px-4 font-medium text-right">Total</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400">{b.id}</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">{b.vehicleName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{b.customerName}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 dark:text-slate-200">{b.serviceType}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{b.branch}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 text-xs">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDateShort(b.pickupDate)}</span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                          {b.days} day{b.days === 1 ? '' : 's'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {formatMoney(b.totalUsd, currency)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            b.status === 'Cancelled'
                              ? 'text-red-600 dark:text-red-400'
                              : b.status === 'Active'
                                ? 'text-blue-700 dark:text-blue-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {b.status !== 'Cancelled' ? (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(b.id)}
                            className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
