import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, Compass, Eye, EyeOff, FileText, Heart, Package, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { api, formatPKR } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Order, Product } from '../../types';
import { ProductCard } from '../../components/ProductCard';
import { ParcelReceiptModal } from '../../components/ParcelReceiptModal';

export const CartPage: React.FC = () => {
  const { items, subtotalPKR, updateQuantity, removeFromCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="w-full px-4 py-24 text-center sm:px-6 lg:px-10">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Private Vault</p>
        <h1 className="font-display mt-2 text-4xl font-semibold text-[#111513]">Your Acquisition Bag is Empty</h1>
        <p className="mt-2 text-xs text-[#6B655C]">Explore untreated Himalayan specimens and bespoke 925 sterling silver rings.</p>
        <Link
          to="/shop"
          className="mt-7 inline-block bg-[#0B1F17] px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#E5C98B] uppercase transition hover:bg-[#163629]"
        >
          Enter The Vault
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-[#E5DFD5] pb-5">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Client Selection</p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513]">Acquisition Bag</h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map(({ product, quantity, ringMounting }) => (
            <div key={product.id} className="flex flex-wrap items-center gap-5 border border-[#E5DFD5] bg-white p-4 sm:flex-nowrap">
              <img
                src={product.images?.[0] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300'}
                alt={product.name}
                className="h-24 w-20 object-cover bg-[#F2EDE4]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8A6B36] uppercase">
                  {product.gemstone_type} • {product.origin}
                </p>
                <h3 className="font-display mt-0.5 text-2xl font-semibold text-[#111513]">{product.name}</h3>
                <p className="text-xs text-[#6B655C]">{product.weight_carats} ct • {product.cut}</p>
                {ringMounting?.enabled && (
                  <div className="mt-1.5 inline-block border border-[#D6C3A1] bg-[#F8F5EF] px-2.5 py-1 text-[11px] text-[#5C574F]">
                    <span className="font-semibold text-[#A88B59]">925 Silver Setting:</span> {ringMounting.style} • {ringMounting.ringSize}
                    {ringMounting.engraving ? ` • Engraving: "${ringMounting.engraving}"` : ''} (+{formatPKR(ringMounting.feePkr)})
                  </div>
                )}
                <p className="mt-1.5 text-sm font-semibold text-[#0B1F17]">
                  {formatPKR(Number(product.price_pkr) + (ringMounting?.enabled ? ringMounting.feePkr : 0))}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="h-8 w-8 border border-[#DDD5C7] bg-[#FAF8F4] text-xs font-semibold hover:border-[#0B1F17]"
                >
                  -
                </button>
                <span className="w-7 text-center text-xs font-semibold">{quantity}</span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="h-8 w-8 border border-[#DDD5C7] bg-[#FAF8F4] text-xs font-semibold hover:border-[#0B1F17]"
                >
                  +
                </button>
                <button
                  onClick={() => removeFromCart(product.id)}
                  className="ml-2 p-2 text-[#8C8478] transition hover:text-rose-700"
                  aria-label="Remove specimen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit border border-[#E5DFD5] bg-white p-6 lg:col-span-4">
          <h2 className="font-display text-2xl font-semibold text-[#111513]">Acquisition Summary</h2>
          <div className="mt-5 space-y-3 border-b border-[#EFEAE1] pb-5 text-xs">
            <div className="flex justify-between text-[#5E584F]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#111513]">{formatPKR(subtotalPKR)}</span>
            </div>
            <div className="flex justify-between text-[#5E584F]">
              <span>Insured Courier (Pakistan)</span>
              <span className="font-semibold text-[#0B1F17]">COMPLIMENTARY</span>
            </div>
            <div className="flex justify-between text-[#5E584F]">
              <span>Settlement</span>
              <span className="font-semibold text-[#111513]">Cash on Delivery</span>
            </div>
          </div>
          <div className="mt-5 flex justify-between text-base font-semibold text-[#111513]">
            <span>Total Payable</span>
            <span>{formatPKR(subtotalPKR)}</span>
          </div>
          <Link
            to="/checkout"
            className="mt-6 block w-full bg-[#0B1F17] py-4 text-center text-xs font-bold tracking-[0.2em] text-[#E5C98B] uppercase transition hover:bg-[#163629]"
          >
            Proceed to COD Dispatch
          </Link>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { items, subtotalPKR, clearCart } = useCart();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Peshawar');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrder = useMutation({
    mutationFn: async () => {
      const payload = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        city: city.trim(),
        shipping_address: shippingAddress.trim(),
        notes: [
          notes.trim(),
          ...items
            .filter((i) => i.ringMounting?.enabled)
            .map(
              (i) =>
                `[925 RING COMMISSION: ${i.product.name} | Style: ${i.ringMounting!.style} | Size: ${i.ringMounting!.ringSize}${i.ringMounting!.engraving ? ` | Engraving: "${i.ringMounting!.engraving}"` : ''} | Add-on: PKR ${i.ringMounting!.feePkr}]`
            ),
        ]
          .filter(Boolean)
          .join(' | ') || null,
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      };
      const res = await api.post<Order>('/orders', payload);
      return res.data;
    },
    onSuccess: (order) => {
      setPlacedOrder(order);
      clearCart();
    },
    onError: (err: any) => {
      const detail = err?.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map((d: any) => d.msg).join(', '));
      } else {
        setError(detail || err?.message || 'Failed to place order. Please verify your delivery details.');
      }
    },
  });

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#B69356] bg-[#0B1F17] text-[#E5C98B]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="mt-5 text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Dispatch Registered</p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513]">Acquisition Confirmed</h1>
        <p className="mt-2 text-xs text-[#5E584F]">
          Thank you, <span className="font-semibold text-[#111513]">{placedOrder.customer_name}</span>. Your parcel dossier reference is{' '}
          <span className="font-mono font-bold text-[#0B1F17]">{placedOrder.order_number}</span>.
        </p>
        <div className="mt-6 border border-[#E5DFD5] bg-white p-6 text-left text-xs space-y-2">
          <p><span className="text-[#8A6B36] uppercase tracking-wider font-semibold">Settlement:</span> Cash on Delivery (PKR)</p>
          <p><span className="text-[#8A6B36] uppercase tracking-wider font-semibold">Amount Due on Arrival:</span> <strong>{formatPKR(placedOrder.total_amount_pkr)}</strong></p>
          <p><span className="text-[#8A6B36] uppercase tracking-wider font-semibold">Destination:</span> {placedOrder.shipping_address}, {placedOrder.city}</p>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setReceiptOpen(true)}
            className="gem-glow-solid inline-flex cursor-pointer items-center gap-2 bg-[#171717] px-6 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
          >
            <FileText className="h-3.5 w-3.5" /> View / Print Dispatch Receipt
          </button>
          <Link to="/orders" className="gem-glow border border-[#171717] bg-white px-6 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#171717] uppercase hover:border-[#A88B59] hover:text-[#A88B59]">
            Track Parcel
          </Link>
          <Link to="/shop" className="gem-glow border border-[#D6CEC0] bg-[#F8F5EF] px-6 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#858078] uppercase hover:text-[#171717]">
            Return to Vault
          </Link>
        </div>
        <ParcelReceiptModal order={receiptOpen ? placedOrder : null} onClose={() => setReceiptOpen(false)} />
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Nationwide Courier</p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513]">Cash on Delivery Dispatch</h1>
        <p className="mt-1 text-xs text-[#6B655C]">No advance payment required—settle in PKR upon sealed parcel arrival.</p>

        {error && (
          <div className="mt-5 border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="mt-6 border border-[#E5DFD5] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#5E584F]">Your acquisition bag is currently empty.</p>
            <Link to="/shop" className="mt-4 inline-block bg-[#0B1F17] px-6 py-3 text-xs font-bold tracking-[0.18em] text-[#E5C98B] uppercase">
              Return to Vault
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              createOrder.mutate();
            }}
            className="mt-6 space-y-5 border border-[#E5DFD5] bg-white p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Recipient Full Name *</label>
                <input
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Mobile Number (Pakistan) *</label>
                <input
                  required
                  minLength={7}
                  placeholder="0300-1234567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Email Address *</label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Destination City *</label>
                <input
                  required
                  minLength={2}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Complete Street Address *</label>
              <textarea
                required
                minLength={5}
                rows={2}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Atelier &amp; Delivery Notes (Optional)</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ring sizing, lab certificate request, or landmark..."
                className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#0B1F17] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between border border-[#E5DFD5] bg-[#FAF8F4] p-4 text-sm font-semibold">
              <span className="flex items-center gap-2 text-[#0B1F17]">
                <Truck className="h-4 w-4 text-[#8A6B36]" /> Total Cash on Delivery Payable
              </span>
              <span className="text-lg">{formatPKR(subtotalPKR)}</span>
            </div>

            <button
              type="submit"
              disabled={createOrder.isPending || items.length === 0}
              className="w-full bg-[#0B1F17] py-4 text-xs font-bold tracking-[0.2em] text-[#E5C98B] uppercase transition hover:bg-[#163629] disabled:opacity-50"
            >
              {createOrder.isPending ? 'Registering Dispatch...' : 'Confirm Cash on Delivery Order'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const OrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [guestOrder, setGuestOrder] = useState<Order | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<Order | null>(null);

  const { data: myOrders } = useQuery({
    queryKey: ['my-orders'],
    enabled: !!user,
    queryFn: async () => (await api.get<Order[]>('/orders/me')).data,
  });

  const handleTrackGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    try {
      const res = await api.get<Order>(`/orders/track/${lookupNumber.trim()}`, {
        params: { email: lookupEmail.trim() },
      });
      setGuestOrder(res.data);
    } catch (err: any) {
      setGuestOrder(null);
      setLookupError(err?.response?.data?.detail || 'No insured parcel matched that reference number and email.');
    }
  };

  const ordersToShow = user ? myOrders || [] : guestOrder ? [guestOrder] : [];

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A88B59] uppercase">Courier Ledger</p>
        <h1 className="font-display mt-1 text-4xl font-normal text-[#171717] dark:text-[#F4F1EA]">
          Shipment History &amp; Tracking
        </h1>

        {!user && (
          <form onSubmit={handleTrackGuest} className="mt-6 grid grid-cols-1 gap-3 border border-[#E7E1D6] bg-white p-5 sm:grid-cols-3 dark:border-[#2B2926] dark:bg-[#1A1918]">
            <input
              required
              placeholder="Order Reference (e.g. GMR-...)"
              value={lookupNumber}
              onChange={(e) => setLookupNumber(e.target.value)}
              className="border border-[#D6CEC0] bg-[#F8F5EF] px-3.5 py-2.5 text-xs focus:border-[#A88B59] focus:bg-white focus:outline-none dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
            />
            <input
              required
              type="email"
              placeholder="Order Email Address"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              className="border border-[#D6CEC0] bg-[#F8F5EF] px-3.5 py-2.5 text-xs focus:border-[#A88B59] focus:bg-white focus:outline-none dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
            />
            <button type="submit" className="gem-glow-solid cursor-pointer bg-[#171717] px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]">
              Locate Parcel
            </button>
          </form>
        )}

        {lookupError && (
          <div className="mt-4 border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {lookupError}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {ordersToShow.length === 0 ? (
            <div className="border border-[#E7E1D6] bg-white px-6 py-14 text-center dark:border-[#2B2926] dark:bg-[#1A1918]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#D6C3A1] bg-[#F8F5EF] text-[#A88B59] dark:bg-[#141413]">
                <Package className="h-5 w-5" />
              </div>
              <p className="mt-4 text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
                Tamper-Sealed Courier Log
              </p>
              <h2 className="font-display mt-1 text-2xl font-normal text-[#171717] dark:text-[#F4F1EA]">
                {user ? 'No Parcels Dispatched Yet' : 'Enter Your Parcel Reference Above'}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs text-[#858078]">
                {user
                  ? 'Once you reserve a specimen for Cash on Delivery dispatch, your live tracking status and printable receipt will appear here.'
                  : 'Track any insured Cash on Delivery parcel dispatched from Peshawar using your GMR order reference and email.'}
              </p>
              <Link
                to="/shop"
                className="gem-glow inline-flex items-center gap-2 border border-[#171717] px-6 py-3 mt-6 text-[11px] font-semibold tracking-[0.2em] text-[#171717] uppercase transition-colors hover:bg-[#171717] hover:text-[#F8F5EF] dark:border-[#D6C3A1] dark:text-[#D6C3A1]"
              >
                <Compass className="h-3.5 w-3.5" /> Browse Vault Specimens
              </Link>
            </div>
          ) : (
            ordersToShow.map((order) => (
              <div key={order.id} className="border border-[#E7E1D6] bg-white p-6 dark:border-[#2B2926] dark:bg-[#1A1918]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE1] pb-3.5 dark:border-[#2B2926]">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#171717] dark:text-[#D6C3A1]">{order.order_number}</span>
                    <p className="text-[11px] text-[#858078]">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(order)}
                      className="gem-glow inline-flex cursor-pointer items-center gap-1.5 border border-[#D6CEC0] bg-[#F8F5EF] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#171717] uppercase hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
                    >
                      <FileText className="h-3 w-3 text-[#A88B59]" /> Receipt
                    </button>
                    <span className="border border-[#A88B59] bg-[#F8F5EF] px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#171717] uppercase dark:bg-[#141413] dark:text-[#D6C3A1]">
                      {order.status}
                    </span>
                  </div>
                </div>
                <div className="mt-3.5 space-y-1.5 text-xs">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-[#5C574F] dark:text-[#CFCAC0]">
                      <span>{item.product_name} × {item.quantity}</span>
                      <span className="font-semibold text-[#171717] dark:text-[#F4F1EA]">{formatPKR(item.subtotal_pkr)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between border-t border-[#EFEAE1] pt-3.5 text-xs font-semibold dark:border-[#2B2926]">
                  <span>COD Total ({order.city})</span>
                  <span className="text-sm text-[#A88B59]">{formatPKR(order.total_amount_pkr)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <ParcelReceiptModal order={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
    </div>
  );
};

export const WishlistPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: items } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => (await api.get<Product[]>('/users/wishlist')).data,
  });

  const removeWish = useMutation({
    mutationFn: async (id: number) => api.delete(`/users/me/wishlist/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-[#E7E1D6] pb-5 dark:border-[#2B2926]">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A88B59] uppercase">Collector Folio</p>
        <h1 className="font-display mt-1 text-4xl font-normal text-[#171717] dark:text-[#F4F1EA]">
          Saved Vault Specimens
        </h1>
      </div>
      {items && items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl border border-[#E7E1D6] bg-white px-6 py-14 text-center dark:border-[#2B2926] dark:bg-[#1A1918]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#D6C3A1] bg-[#F8F5EF] text-[#A88B59] dark:bg-[#141413]">
            <Heart className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
            Personal Curation
          </p>
          <h2 className="font-display mt-1 text-2xl font-normal text-[#171717] dark:text-[#F4F1EA]">
            Your Collector Folio is Empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs text-[#858078]">
            Tap the heart icon on any specimen in The Vault to bookmark stones for side-by-side evaluation or future acquisition.
          </p>
          <Link
            to="/shop"
            className="gem-glow-solid mt-6 inline-flex items-center gap-2 bg-[#171717] px-6 py-3 text-[11px] font-semibold tracking-[0.2em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
          >
            Explore The Vault <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items?.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted
              onToggleWishlist={(id) => removeWish.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.patch('/users/me', { full_name: fullName, phone, city, address });
    await refreshUser();
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Private Client</p>
      <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513]">Collector Profile</h1>
      <form onSubmit={handleSave} className="mt-6 space-y-4 border border-[#E5DFD5] bg-white p-6 sm:p-8">
        <div>
          <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Full Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">City</label>
          <input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Default Shipping Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs" />
        </div>
        {saved && <p className="text-xs font-semibold text-[#0B1F17]">Collector preferences saved.</p>}
        <button type="submit" className="bg-[#0B1F17] px-6 py-3 text-xs font-bold tracking-[0.18em] text-[#E5C98B] uppercase">
          Save Preferences
        </button>
      </form>
    </div>
  );
};

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState('Peshawar');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const u = isRegister
        ? await register({ full_name: fullName, email, password, city })
        : await login(email, password);
      navigate(u.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Authentication failed.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="border border-[#E5DFD5] bg-white p-8">
        <p className="text-[10px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Gemora Peshawar</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#111513]">
          {isRegister ? 'Register Collector Account' : 'Maison Sign In'}
        </h1>
        <p className="mt-1.5 text-xs text-[#6B655C]">
          {isRegister ? 'Save vault specimens and track insured COD parcels.' : 'Access your collector folio or Curator Studio.'}
        </p>

        {error && <div className="mt-4 border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs"
              />
            </div>
          )}
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">Password</label>
            <div className="relative mt-1.5">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#DDD5C7] bg-[#FAF8F4] py-2.5 pl-3.5 pr-10 text-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#787166] hover:text-[#111513]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {isRegister && (
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2.5 text-xs"
              />
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-[#0B1F17] py-3.5 text-xs font-bold tracking-[0.2em] text-[#E5C98B] uppercase transition hover:bg-[#163629]"
          >
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setIsRegister((v) => !v)}
          className="mt-5 w-full text-center text-xs font-semibold text-[#0B1F17] underline decoration-[#B69356] underline-offset-4"
        >
          {isRegister ? 'Already registered? Sign In' : 'New to Gemora? Register Collector Account'}
        </button>
      </div>
    </div>
  );
};



