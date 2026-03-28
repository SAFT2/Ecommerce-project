import { useMemo, useState } from 'react';
import { CreditCardIcon, MapPinIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import api from '../api/axios';
import PrimaryButton from '../components/ui/PrimaryButton';
import SecondaryButton from '../components/ui/SecondaryButton';
import Badge from '../components/ui/Badge';
import { useCart } from '../context/CartContext.jsx';

const PAYMENT_OPTIONS = [
  { value: 'telebirr', label: 'Telebirr' },
  { value: 'cbe', label: 'CBE Birr' },
  { value: 'cash_on_delivery', label: 'Cash on Delivery' },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    city: '',
    subCity: '',
    streetAddress: '',
    landmark: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [placingOrder, setPlacingOrder] = useState(false);

  const itemCount = useMemo(
    () => cart.reduce((count, item) => count + (Number(item.quantity) || 0), 0),
    [cart]
  );

  if (!cart.length) {
    return (
      <section className="card-surface mx-auto max-w-lg p-8 text-center">
        <h1 className="text-xl font-bold text-secondary-900">Checkout unavailable</h1>
        <p className="mt-2 text-sm text-secondary-600">Your cart is empty. Add products before checking out.</p>
        <PrimaryButton className="mt-5" onClick={() => navigate('/')}>
          Back to Store
        </PrimaryButton>
      </section>
    );
  }

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const fields = [form.fullName, form.phone, form.city, form.subCity, form.streetAddress].map((value) =>
      value.trim()
    );
    if (fields.some((value) => !value)) {
      toast.error('Please complete all shipping fields');
      return;
    }

    const shippingAddressParts = [
      `Name: ${form.fullName.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `City: ${form.city.trim()}`,
      `Sub-city: ${form.subCity.trim()}`,
      `Street: ${form.streetAddress.trim()}`,
    ];

    if (form.landmark.trim()) {
      shippingAddressParts.push(`Landmark: ${form.landmark.trim()}`);
    }

    const shippingAddress = shippingAddressParts.join(', ');

    setPlacingOrder(true);

    try {
      await api.post('/orders', {
        shippingAddress,
        paymentMethod,
      });

      toast.success('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (error) {
      toast.error(error.userMessage || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <form onSubmit={handleSubmit} className="card-surface p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <MapPinIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Checkout</h1>
            <p className="text-sm text-secondary-600">Enter shipping details and confirm your payment method.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-medium text-secondary-700">Full Name</span>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="Abebe Kebede"
              required
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-secondary-700">Phone</span>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="+251..."
              required
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-sm font-medium text-secondary-700">City</span>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="Addis Ababa"
              required
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-secondary-700">Sub-city / District</span>
            <input
              name="subCity"
              value={form.subCity}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="Bole"
              required
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-secondary-700">Street Address</span>
            <input
              name="streetAddress"
              value={form.streetAddress}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="Woreda 03, House No. 123"
              required
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="text-sm font-medium text-secondary-700">Landmark (optional)</span>
            <input
              name="landmark"
              value={form.landmark}
              onChange={handleChange}
              className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
              placeholder="Near Friendship Mall"
            />
          </label>
        </div>

        <div className="mt-6">
          <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-secondary-800">
            <CreditCardIcon className="h-4 w-4" />
            Payment Method
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {PAYMENT_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition ${
                  paymentMethod === option.value
                    ? 'border-primary-300 bg-primary-50 text-primary-700'
                    : 'border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  checked={paymentMethod === option.value}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          <PrimaryButton type="submit" loading={placingOrder} className="min-w-44">
            Place Order
          </PrimaryButton>
          <SecondaryButton onClick={() => navigate('/cart')}>Back to Cart</SecondaryButton>
        </div>
      </form>

      <aside className="card-surface h-fit p-6 sm:p-7 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-secondary-900">Order Summary</h2>
        <p className="mt-1 text-sm text-secondary-600">{itemCount} item(s)</p>

        <div className="mt-5 space-y-3">
          {cart.map((item) => (
            <div key={String(item.productId?._id || item._id)} className="flex items-center justify-between gap-3">
              <div>
                <p className="line-clamp-1 text-sm font-semibold text-secondary-800">{item.productId?.name || 'Product'}</p>
                <p className="text-xs text-secondary-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold text-secondary-900">
                ${(Number(item.productId?.price || 0) * Number(item.quantity || 0)).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 border-t border-secondary-200 pt-4 text-sm">
          <div className="flex items-center justify-between text-secondary-600">
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-secondary-900">
            <span className="font-semibold">Total</span>
            <span className="text-lg font-extrabold">${cartTotal.toFixed(2)}</span>
          </div>
        </div>

        <Badge tone="primary" className="mt-4">Secure checkout enabled</Badge>
      </aside>
    </section>
  );
}

export default CheckoutPage;
