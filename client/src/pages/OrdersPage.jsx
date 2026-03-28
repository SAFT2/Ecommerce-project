import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';
import Badge from '../components/ui/Badge';

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return 'N/A';
  }
};

const capitalize = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);

const formatPaymentMethod = (value = 'cash_on_delivery') => {
  if (value === 'telebirr') return 'Telebirr';
  if (value === 'cbe') return 'CBE Birr';
  if (value === 'cash_on_delivery') return 'Cash on Delivery';
  return capitalize(value.replace(/_/g, ' '));
};

const paymentBadgeClass = (paymentStatus) => {
  if (paymentStatus === 'paid') {
    return 'success';
  }

  if (paymentStatus === 'failed') {
    return 'danger';
  }

  return 'warning';
};

const orderBadgeClass = (orderStatus) => {
  if (orderStatus === 'delivered') {
    return 'success';
  }

  if (orderStatus === 'shipped') {
    return 'info';
  }

  if (orderStatus === 'processing') {
    return 'primary';
  }

  return 'warning';
};

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/myorders');
        setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        toast.error(error.userMessage || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm">
        Loading your orders...
      </section>
    );
  }

  const pendingPaymentsCount = orders.filter((order) => (order.paymentStatus || 'pending') === 'pending').length;
  const deliveredOrdersCount = orders.filter((order) => order.status === 'delivered').length;

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="card-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">Total Orders</p>
          <p className="mt-2 text-2xl font-black text-secondary-900">{orders.length}</p>
        </article>
        <article className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Pending Payments</p>
          <p className="mt-2 text-2xl font-black text-amber-800">{pendingPaymentsCount}</p>
        </article>
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Delivered Orders</p>
          <p className="mt-2 text-2xl font-black text-emerald-800">{deliveredOrdersCount}</p>
        </article>
      </div>

      <div className="card-surface p-6">
        <h1 className="text-2xl font-bold text-secondary-900">My Orders</h1>

        {!orders.length ? (
          <p className="mt-4 text-secondary-600">You have not placed any orders yet.</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-secondary-500">
                  <th className="px-3 py-3 font-semibold">Order ID</th>
                  <th className="px-3 py-3 font-semibold">Date</th>
                  <th className="px-3 py-3 font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Payment</th>
                  <th className="px-3 py-3 font-semibold">Payment Status</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="text-sm text-secondary-700">
                    <td className="px-3 py-3 font-mono text-xs text-secondary-600">{order._id}</td>
                    <td className="px-3 py-3">{formatDate(order.createdAt)}</td>
                    <td className="px-3 py-3 font-semibold text-secondary-900">
                      ${Number(order.totalPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-3 py-3">{formatPaymentMethod(order.paymentMethod)}</td>
                    <td className="px-3 py-3">
                      <Badge tone={paymentBadgeClass(order.paymentStatus || 'pending')}>
                        {capitalize(order.paymentStatus || 'pending')}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={orderBadgeClass(order.status || 'pending')}>
                        {capitalize(order.status || 'pending')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default OrdersPage;
