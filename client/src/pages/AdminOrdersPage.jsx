import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';
import Badge from '../components/ui/Badge';
import SecondaryButton from '../components/ui/SecondaryButton';

const ALLOWED_STATUSES = ['pending', 'processing', 'shipped', 'delivered'];
const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'failed'];

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return 'N/A';
  }
};

const formatPaymentMethod = (value = 'cash_on_delivery') => {
  if (value === 'telebirr') return 'Telebirr';
  if (value === 'cbe') return 'CBE Birr';
  if (value === 'cash_on_delivery') return 'Cash on Delivery';
  return value;
};

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState('');
  const [updatingPaymentId, setUpdatingPaymentId] = useState('');

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/all');
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.userMessage || 'Failed to load all orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingOrderId(orderId);

    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      setOrders((prev) => prev.map((order) => (order._id === orderId ? data : order)));
      toast.success('Order status updated');
    } catch (error) {
      toast.error(error.userMessage || 'Failed to update order status');
    } finally {
      setUpdatingOrderId('');
    }
  };

  const handlePaymentStatusChange = async (orderId, paymentStatus) => {
    setUpdatingPaymentId(orderId);

    try {
      const { data } = await api.put(`/orders/${orderId}/payment-status`, { paymentStatus });
      setOrders((prev) => prev.map((order) => (order._id === orderId ? data : order)));
      toast.success('Payment status updated');
    } catch (error) {
      toast.error(error.userMessage || 'Failed to update payment status');
    } finally {
      setUpdatingPaymentId('');
    }
  };

  const pendingOrdersCount = orders.filter((order) => order.status === 'pending').length;
  const pendingPaymentsCount = orders.filter((order) => order.paymentStatus === 'pending').length;
  const paidPaymentsCount = orders.filter((order) => order.paymentStatus === 'paid').length;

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

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Orders</p>
          <p className="mt-2 text-2xl font-black text-slate-900">{orders.length}</p>
        </article>
        <article className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Pending Orders</p>
          <p className="mt-2 text-2xl font-black text-amber-800">{pendingOrdersCount}</p>
        </article>
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Paid / Pending Payments</p>
          <p className="mt-2 text-2xl font-black text-emerald-800">{paidPaymentsCount} / {pendingPaymentsCount}</p>
        </article>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
          <p className="mt-1 text-sm text-slate-600">All customer orders appear here for admin processing.</p>
        </div>

        <SecondaryButton onClick={fetchOrders}>
          Refresh
        </SecondaryButton>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-600">Loading orders...</p>
      ) : !orders.length ? (
        <p className="mt-6 text-sm text-slate-600">No orders yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="px-3 py-3 font-semibold">Order ID</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Total</th>
                <th className="px-3 py-3 font-semibold">Payment</th>
                <th className="px-3 py-3 font-semibold">Payment Status</th>
                <th className="px-3 py-3 font-semibold">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{order._id}</td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-slate-900">{order.userId?.name || 'Unknown user'}</p>
                    <p className="text-xs text-slate-500">{order.userId?.email || 'No email'}</p>
                  </td>
                  <td className="px-3 py-3">{formatDate(order.createdAt)}</td>
                  <td className="px-3 py-3 font-semibold text-slate-900">
                    ${Number(order.totalPrice || 0).toFixed(2)}
                  </td>
                  <td className="px-3 py-3">{formatPaymentMethod(order.paymentMethod)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={paymentBadgeClass(order.paymentStatus || 'pending')}>
                        {order.paymentStatus || 'pending'}
                      </Badge>

                      <select
                        value={order.paymentStatus || 'pending'}
                        disabled={updatingPaymentId === order._id}
                        onChange={(event) => handlePaymentStatusChange(order._id, event.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
                      >
                        {ALLOWED_PAYMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={orderBadgeClass(order.status)}>
                        {order.status}
                      </Badge>

                      <select
                        value={order.status}
                        disabled={updatingOrderId === order._id}
                        onChange={(event) => handleStatusChange(order._id, event.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
                      >
                        {ALLOWED_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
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

export default AdminOrdersPage;
