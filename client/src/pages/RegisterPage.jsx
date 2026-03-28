import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import PrimaryButton from '../components/ui/PrimaryButton';
import { useAuth } from '../context/AuthContext.jsx';

function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch {
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-md card-surface p-6 sm:p-7">
      <h1 className="text-2xl font-bold text-secondary-900">Create your account</h1>
      <p className="mt-1 text-sm text-secondary-600">Join TebaMart and start ordering in minutes.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-secondary-700">Name</span>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-secondary-700">Email</span>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-secondary-700">Password</span>
          <input
            id="password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-xl border border-secondary-300 px-3 py-2.5 text-sm outline-none transition focus:border-primary-400"
          />
        </label>

        <PrimaryButton type="submit" loading={loading} className="w-full">
          Register
        </PrimaryButton>

        <p className="text-center text-sm text-secondary-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign in
          </Link>
        </p>
      </form>
    </section>
  );
}

export default RegisterPage;