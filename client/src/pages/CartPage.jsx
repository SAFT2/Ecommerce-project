import { useMemo, useState } from 'react';
import { ShoppingCartIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import LoadingSpinner from '../components/ui/LoadingSpinner';
import PrimaryButton from '../components/ui/PrimaryButton';
import SecondaryButton from '../components/ui/SecondaryButton';
import { useCart } from '../context/CartContext.jsx';

function CartPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, updateQuantity, removeFromCart, isCartLoading } = useCart();

  const [busyItemId, setBusyItemId] = useState('');

  const itemCount = useMemo(
    () => cart.reduce((count, item) => count + (Number(item.quantity) || 0), 0),
    [cart]
  );

  const handleIncrease = async (productId, quantity) => {
    setBusyItemId(productId);

    try {
      await updateQuantity(productId, quantity + 1);
    } catch (error) {
      toast.error(error.userMessage || 'Failed to update quantity');
    } finally {
      setBusyItemId('');
    }
  };

  const handleDecrease = async (productId, quantity) => {
    setBusyItemId(productId);

    try {
      if (quantity <= 1) {
        await removeFromCart(productId);
      } else {
        await updateQuantity(productId, quantity - 1);
      }
    } catch (error) {
      toast.error(error.userMessage || 'Failed to update quantity');
    } finally {
      setBusyItemId('');
    }
  };

  const handleRemove = async (productId) => {
    setBusyItemId(productId);

    try {
      await removeFromCart(productId);
    } catch (error) {
      toast.error(error.userMessage || 'Failed to remove item');
    } finally {
      setBusyItemId('');
    }
  };

  if (isCartLoading) {
    return (
      <section className="card-surface flex items-center justify-center gap-3 p-10 text-secondary-600">
        <LoadingSpinner />
        <span>Loading your cart...</span>
      </section>
    );
  }

  if (!cart.length) {
    return (
      <section className="card-surface mx-auto max-w-lg p-10 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
          <ShoppingCartIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-secondary-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-secondary-600">Looks like you have not added anything yet.</p>
        <PrimaryButton className="mt-6" onClick={() => navigate('/')}>
          Start Shopping
        </PrimaryButton>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <div className="card-surface p-6">
        <h1 className="text-2xl font-black text-secondary-900">Your Cart ({itemCount})</h1>

        <div className="mt-6 space-y-4">
          {cart.map((item) => {
            const product = item.productId || {};
            const isBusy = busyItemId === String(product._id || '');
            const quantity = Number(item.quantity) || 0;
            const lineTotal = quantity * (Number(product.price) || 0);

            return (
              <article
                key={String(product._id || item._id)}
                className="flex flex-col gap-4 rounded-xl border border-secondary-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
                  alt={product.name || 'Product'}
                  className="h-20 w-20 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-semibold text-secondary-900">{product.name || 'Product'}</h2>
                  <p className="text-sm text-secondary-600">${Number(product.price || 0).toFixed(2)} each</p>
                  <p className="mt-1 text-sm font-semibold text-secondary-900">
                    Line total: ${lineTotal.toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDecrease(String(product._id), quantity)}
                    disabled={isBusy}
                    className="h-9 w-9 rounded-lg border border-secondary-300 text-secondary-700 transition hover:bg-secondary-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold text-secondary-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleIncrease(String(product._id), quantity)}
                    disabled={isBusy}
                    className="h-9 w-9 rounded-lg border border-secondary-300 text-secondary-700 transition hover:bg-secondary-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(String(product._id))}
                  disabled={isBusy}
                  className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Remove
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <aside className="card-surface h-fit p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-secondary-900">Summary</h2>
        <p className="mt-1 text-sm text-secondary-600">Review totals before checkout.</p>

        <div className="mt-5 space-y-3 border-t border-secondary-200 pt-4 text-sm">
          <div className="flex items-center justify-between text-secondary-600">
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-secondary-900">
            <span className="font-semibold">Total</span>
            <span className="text-lg font-extrabold">${cartTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <PrimaryButton className="w-full" onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </PrimaryButton>
          <SecondaryButton className="w-full" onClick={() => navigate('/')}>
            Continue Shopping
          </SecondaryButton>
        </div>
      </aside>
    </section>
  );
}

export default CartPage;
