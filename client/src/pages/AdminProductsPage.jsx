import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';
import Badge from '../components/ui/Badge';
import PrimaryButton from '../components/ui/PrimaryButton';
import SecondaryButton from '../components/ui/SecondaryButton';

const INITIAL_FORM = {
  name: '',
  description: '',
  category: '',
  price: '',
  stock: '',
  image: '',
};

const mapProductToForm = (product) => ({
  name: product?.name || '',
  description: product?.description || '',
  category: product?.category || '',
  price: String(product?.price ?? ''),
  stock: String(product?.stock ?? ''),
  image: product?.image || '',
});

const buildPayload = (form) => ({
  name: form.name.trim(),
  description: form.description.trim(),
  category: form.category.trim(),
  image: form.image.trim(),
  price: Number(form.price),
  stock: Number(form.stock),
});

function AdminProductsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState(INITIAL_FORM);
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.userMessage || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const payload = buildPayload(form);

      const { data } = await api.post('/products', payload);
      setProducts((prev) => [data, ...prev]);
      setForm(INITIAL_FORM);
      toast.success('Product created successfully');
    } catch (error) {
      toast.error(error.userMessage || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    setDeletingId(productId);

    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((product) => product._id !== productId));
      toast.success('Product deleted');
    } catch (error) {
      toast.error(error.userMessage || 'Failed to delete product');
    } finally {
      setDeletingId('');
    }
  };

  const startEditing = (product) => {
    setEditingId(product._id);
    setEditForm(mapProductToForm(product));
  };

  const cancelEditing = () => {
    setEditingId('');
    setEditForm(INITIAL_FORM);
  };

  const handleEditChange = (event) => {
    setEditForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editingId) {
      return;
    }

    setSavingEdit(true);

    try {
      const payload = buildPayload(editForm);
      const { data } = await api.put(`/products/${editingId}`, payload);

      setProducts((prev) => prev.map((product) => (product._id === editingId ? data : product)));
      toast.success('Product updated successfully');
      cancelEditing();
    } catch (error) {
      toast.error(error.userMessage || 'Failed to update product');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="card-surface p-6">
        <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
        <p className="mt-1 text-sm text-slate-600">Create, edit, and remove products shown on the storefront.</p>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product name"
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
          />
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Category"
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
          />
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
          />
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock"
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
          />
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="Image URL (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 md:col-span-2"
          />
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Description"
            required
            rows={3}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 md:col-span-2"
          />

          <div className="md:col-span-2">
            <PrimaryButton type="submit" loading={submitting}>
              Create Product
            </PrimaryButton>
          </div>
        </form>
      </div>

      {editingId ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Edit Product</h2>

          <form onSubmit={handleSaveEdit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              name="name"
              value={editForm.name}
              onChange={handleEditChange}
              placeholder="Product name"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
            />
            <input
              name="category"
              value={editForm.category}
              onChange={handleEditChange}
              placeholder="Category"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
            />
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={editForm.price}
              onChange={handleEditChange}
              placeholder="Price"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
            />
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={editForm.stock}
              onChange={handleEditChange}
              placeholder="Stock"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500"
            />
            <input
              name="image"
              value={editForm.image}
              onChange={handleEditChange}
              placeholder="Image URL (optional)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 md:col-span-2"
            />
            <textarea
              name="description"
              value={editForm.description}
              onChange={handleEditChange}
              placeholder="Description"
              required
              rows={3}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 md:col-span-2"
            />

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <PrimaryButton type="submit" loading={savingEdit} className="bg-amber-600 hover:bg-amber-500">
                Save Changes
              </PrimaryButton>
              <SecondaryButton type="button" onClick={cancelEditing}>
                Cancel
              </SecondaryButton>
            </div>
          </form>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Existing Products</h2>

        {loading ? (
          <p className="mt-4 text-sm text-slate-600">Loading products...</p>
        ) : !products.length ? (
          <p className="mt-4 text-sm text-slate-600">No products yet. Create your first product above.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Category</th>
                  <th className="px-3 py-2 font-semibold">Price</th>
                  <th className="px-3 py-2 font-semibold">Stock</th>
                  <th className="px-3 py-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="px-3 py-3 font-medium text-slate-900">{product.name}</td>
                    <td className="px-3 py-3">{product.category}</td>
                    <td className="px-3 py-3">${Number(product.price || 0).toFixed(2)}</td>
                    <td className="px-3 py-3">
                      {Number(product.stock || 0) <= 0 ? (
                        <Badge tone="danger">Out</Badge>
                      ) : Number(product.stock || 0) <= 5 ? (
                        <Badge tone="warning">Low ({Number(product.stock || 0)})</Badge>
                      ) : (
                        <Badge tone="success">{Number(product.stock || 0)}</Badge>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => startEditing(product)}
                        className="mr-2 rounded-md bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product._id)}
                        disabled={deletingId === product._id || savingEdit}
                        className="rounded-md bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deletingId === product._id ? 'Deleting...' : 'Delete'}
                      </button>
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

export default AdminProductsPage;
