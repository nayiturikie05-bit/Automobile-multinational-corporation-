import { FormEvent, useState } from 'react';
import { REGIONAL_HUBS } from '../data/corpData';
import { CartItem, CurrencyCode, OrderRecord } from '../types/corp';
import { formatMoney, generateId } from '../lib/format';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (order: OrderRecord) => void;
}

export function CartDrawer({
  open,
  onClose,
  currency,
  items,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryHub, setDeliveryHub] = useState(REGIONAL_HUBS[0].name);
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('Bank Transfer');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const subtotalUsd = items.reduce((sum, i) => sum + i.unitPriceUsd * i.quantity, 0);

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !customerName.trim() || !customerEmail.trim()) return;

    const order: OrderRecord = {
      id: generateId('ORD'),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      deliveryHub,
      paymentMethod,
      items: [...items],
      totalUsd: subtotalUsd,
      status: 'Reserved',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onCheckout(order);
    setConfirmedOrder(order);
    setCustomerName('');
    setCustomerEmail('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label="Reservation and purchase bag"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reservation &amp; Order Bag
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {items.reduce((s, i) => s + i.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Close bag"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedOrder ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Reservation Confirmed
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Reference <span className="font-mono text-slate-900 dark:text-slate-100">{confirmedOrder.id}</span> has been recorded for{' '}
                {confirmedOrder.deliveryHub}.
              </p>
              <div className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 pt-2">
                {formatMoney(confirmedOrder.totalUsd, currency)}
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="mt-4 px-5 py-2 text-sm font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Your bag is empty. Reserve a vehicle from the Marketplace or add OEM spare parts from the Service Division.
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <li key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.meta}</div>
                      <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-1">
                        {formatMoney(item.unitPriceUsd, currency)} each
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="text-xs text-slate-400 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handlePlaceOrder} className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Buyer Verification
                </h3>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name or company"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <select
                  value={deliveryHub}
                  onChange={(e) => setDeliveryHub(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {REGIONAL_HUBS.map((h) => (
                    <option key={h.id} value={h.name}>
                      Delivery Hub: {h.city} ({h.country})
                    </option>
                  ))}
                </select>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as OrderRecord['paymentMethod'])}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  <option value="Bank Transfer">International Bank Transfer</option>
                  <option value="Mobile Money (RWF)">Mobile Money (RWF)</option>
                  <option value="Corporate Credit">Corporate Credit Line</option>
                  <option value="Installment Finance">Authorized Partner Finance</option>
                </select>

                <div className="pt-3 flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Total Reservation Value</span>
                  <span className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {formatMoney(subtotalUsd, currency)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
                >
                  Submit Reservation
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
