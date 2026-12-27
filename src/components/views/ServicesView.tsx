import { FormEvent, useState } from 'react';
import { REGIONAL_HUBS, SPARE_PARTS, WORKSHOP_IMAGE } from '../../data/corpData';
import { CurrencyCode, ServiceAppointment, SparePart } from '../../types/corp';
import { formatDateShort, formatMoney, generateId } from '../../lib/format';
import { AppImage } from '../AppImage';
import { CheckCircle2, Plus, Wrench } from 'lucide-react';

interface ServicesViewProps {
  currency: CurrencyCode;
  appointments: ServiceAppointment[];
  onCreateAppointment: (apt: ServiceAppointment) => void;
  onAdvanceAppointmentStatus: (id: string) => void;
  onAddPartToCart: (part: SparePart) => void;
}

const SERVICE_OPTIONS: Array<{ type: ServiceAppointment['serviceType']; priceUsd: number }> = [
  { type: 'Routine Maintenance', priceUsd: 160 },
  { type: 'Vehicle Diagnostics', priceUsd: 140 },
  { type: 'Inspection & Certification', priceUsd: 110 },
  { type: 'Tire & Battery', priceUsd: 260 },
  { type: 'Roadside Assistance', priceUsd: 95 },
];

export function ServicesView({
  currency,
  appointments,
  onCreateAppointment,
  onAdvanceAppointmentStatus,
  onAddPartToCart,
}: ServicesViewProps) {
  const [serviceType, setServiceType] = useState<ServiceAppointment['serviceType']>('Vehicle Diagnostics');
  const [vehicleModel, setVehicleModel] = useState('');
  const [plateOrVin, setPlateOrVin] = useState('');
  const [workshopBranch, setWorkshopBranch] = useState(REGIONAL_HUBS[0].name);
  const [preferredDate, setPreferredDate] = useState('2026-12-24');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [partFilter, setPartFilter] = useState<'All' | SparePart['category']>('All');
  const [notice, setNotice] = useState('');
  const [addedPartId, setAddedPartId] = useState<string | null>(null);

  const estPrice = SERVICE_OPTIONS.find((s) => s.type === serviceType)?.priceUsd || 140;

  const filteredParts =
    partFilter === 'All'
      ? SPARE_PARTS
      : SPARE_PARTS.filter((p) => p.category === partFilter);

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    if (!vehicleModel.trim() || !customerName.trim()) return;
    const apt: ServiceAppointment = {
      id: generateId('SRV'),
      serviceType,
      vehicleModel: vehicleModel.trim(),
      plateOrVin: plateOrVin.trim() || 'PENDING',
      workshopBranch,
      preferredDate,
      customerName: customerName.trim(),
      notes: notes.trim() || 'Standard workshop check',
      estimatedUsd: estPrice,
      status: 'Scheduled',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onCreateAppointment(apt);
    setVehicleModel('');
    setPlateOrVin('');
    setCustomerName('');
    setNotes('');
    setNotice(`Appointment ${apt.id} scheduled at ${apt.workshopBranch}.`);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const handleAddPart = (p: SparePart) => {
    onAddPartToCart(p);
    setAddedPartId(p.id);
    window.setTimeout(() => setAddedPartId((cur) => (cur === p.id ? null : cur)), 1200);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Auto Service Division · Workshops &amp; Parts
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            Maintenance, Diagnostics &amp; Spare Parts
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-xl leading-relaxed">
            Schedule certified mechanical repairs, EV battery health diagnostics, tire and battery service, inspection certificates, or urgent roadside dispatch. Order OEM parts directly from regional depots.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">24/7</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Roadside dispatch</div>
            </div>
            <div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">18</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Certified bays</div>
            </div>
            <div>
              <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">521</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">OEM parts in stock</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[200px]">
          <AppImage
            src={WORKSHOP_IMAGE}
            alt="AMMC Automotive Diagnostic and Maintenance Workshop"
            className="w-full h-full object-cover"
            fallbackLabel="Certified Service Bay"
          />
        </div>
      </div>

      {/* Appointment Form + Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleBook}
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>Book Workshop Appointment</span>
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Service Category
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value as ServiceAppointment['serviceType'])}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.type} — Est. {formatMoney(opt.priceUsd, currency)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Vehicle Model
              </label>
              <input
                type="text"
                required
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="e.g., Kivu EV-9"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Plate or VIN
              </label>
              <input
                type="text"
                value={plateOrVin}
                onChange={(e) => setPlateOrVin(e.target.value)}
                placeholder="RAD 123 A"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Workshop Hub
              </label>
              <select
                value={workshopBranch}
                onChange={(e) => setWorkshopBranch(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {REGIONAL_HUBS.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Preferred Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Owner / Fleet Manager
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Diagnostic Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe symptoms or required inspection items..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 resize-none"
            />
          </div>

          {notice && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{notice}</span>
            </p>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Base Estimate</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatMoney(estPrice, currency)}
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              Schedule Job
            </button>
          </div>
        </form>

        {/* Workshop Job Queue */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Workshop Job Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Advance job status through Scheduled, In Bay, and Completed
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {appointments.length} jobs
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{apt.id}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{apt.serviceType}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{formatDateShort(apt.preferredDate)}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {apt.vehicleModel}{' '}
                    <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                      ({apt.plateOrVin})
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {apt.customerName} · {apt.workshopBranch}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-0.5">{apt.notes}</p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(apt.estimatedUsd, currency)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium ${
                        apt.status === 'Completed'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : apt.status === 'In Bay'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {apt.status}
                    </span>
                    {apt.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceAppointmentStatus(apt.id)}
                        className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Advance
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Spare Parts Marketplace */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              OEM Spare Parts Marketplace
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Genuine battery modules, regenerative brakes, tires, and diagnostic hardware
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['All', 'Battery & EV', 'Braking', 'Tires', 'Engine & Drivetrain', 'Diagnostics'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPartFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                    partFilter === cat
                      ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 font-medium">SKU / Part</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Compatibility</th>
                  <th className="py-3 px-4 font-medium">Depot</th>
                  <th className="py-3 px-4 font-medium text-right">Stock</th>
                  <th className="py-3 px-4 font-medium text-right">Unit Price</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredParts.map((part) => (
                  <tr key={part.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400">{part.sku}</div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">{part.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {part.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                      {part.compatibility}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {part.originHub}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {part.stockQty}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatMoney(part.priceUsd, currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleAddPart(part)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1 cursor-pointer ${
                          addedPartId === part.id
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{addedPartId === part.id ? 'Added' : 'Add'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
