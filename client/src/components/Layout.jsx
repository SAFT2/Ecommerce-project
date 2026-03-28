import {
  ArrowRightOnRectangleIcon,
  ClipboardDocumentListIcon,
  HomeIcon,
  ShoppingCartIcon,
  Squares2X2Icon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import PrimaryButton from './ui/PrimaryButton';
import SecondaryButton from './ui/SecondaryButton';

function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const cartItemCount = cart.reduce((count, item) => count + (Number(item.quantity) || 0), 0);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary-500 text-white shadow-sm'
        : 'text-secondary-700 hover:bg-white hover:text-secondary-900 hover:shadow-sm'
    }`;

  const baseLinks = [
    { to: '/', label: 'Home', icon: HomeIcon, end: true },
    ...(!isAdmin ? [{ to: '/orders', label: 'Orders', icon: ClipboardDocumentListIcon }] : []),
    ...(!isAdmin ? [{ to: '/cart', label: 'Cart', icon: ShoppingCartIcon }] : []),
    ...(isAdmin ? [{ to: '/admin/orders', label: 'Manage Orders', icon: Squares2X2Icon }] : []),
    ...(isAdmin ? [{ to: '/admin/products', label: 'Manage Products', icon: Squares2X2Icon }] : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-white/50 bg-white/70 backdrop-blur-md">
        <nav className="app-container flex flex-wrap items-center justify-between gap-3 py-4">
          <Link to="/" className="inline-flex items-center gap-2 rounded-xl px-1 py-1 transition hover:bg-white/70">
            <span className="grid h-9 w-9 place-content-center rounded-xl bg-primary-500 text-sm font-black text-white shadow-sm">
              TM
            </span>
            <span className="text-lg font-extrabold tracking-tight text-secondary-900 sm:text-xl">TebaMart</span>
          </Link>

          <div className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 sm:order-2 sm:w-auto sm:pb-0">
            {baseLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink key={`${link.label}-${link.to}`} to={link.to} end={link.end} className={navLinkClass}>
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="order-2 ml-auto flex items-center gap-2 sm:order-3">
            {user ? (
              <>
                {!isAdmin ? (
                  <Link
                    to="/cart"
                    className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-secondary-200 bg-white text-secondary-700 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-secondary-50"
                    aria-label="Cart"
                  >
                    <ShoppingCartIcon className="h-5 w-5" />
                    <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary-500 px-1 text-[11px] font-semibold text-white">
                      {cartItemCount}
                    </span>
                  </Link>
                ) : null}

                <PrimaryButton onClick={logout} className="px-3 py-2 whitespace-nowrap">
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  Logout
                </PrimaryButton>
              </>
            ) : (
              <>
                <SecondaryButton onClick={() => navigate('/login')}>
                  <UserIcon className="h-4 w-4" />
                  Login
                </SecondaryButton>
                <PrimaryButton onClick={() => navigate('/register')}>Register</PrimaryButton>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="app-container py-8 sm:py-10">
        <div key={location.pathname} className="route-pane">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;