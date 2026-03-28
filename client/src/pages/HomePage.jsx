import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';
import PrimaryButton from '../components/ui/PrimaryButton';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
const INITIAL_VISIBLE_COUNT = 12;
const LOAD_MORE_STEP = 8;

function ProductSkeleton() {
  return (
    <article className="overflow-hidden rounded-xl border border-secondary-200 bg-white shadow-sm">
      <div className="aspect-square animate-pulse bg-secondary-200" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-secondary-200" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-secondary-200" />
        <div className="h-10 animate-pulse rounded-lg bg-secondary-200" />
      </div>
    </article>
  );
}

function HomePage() {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [catalogProducts, setCatalogProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [addingProductId, setAddingProductId] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceBounds, setPriceBounds] = useState({ min: 0, max: 1000 });
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const arePriceFiltersActive =
    priceRange.min !== priceBounds.min || priceRange.max !== priceBounds.max;

  const activeFilters = useMemo(() => {
    const filters = [];

    if (searchTerm) {
      filters.push({
        key: 'search',
        label: `Search: ${searchTerm}`,
        clear: () => setSearchInput(''),
      });
    }

    if (selectedCategory !== 'all') {
      filters.push({
        key: 'category',
        label: `Category: ${selectedCategory}`,
        clear: () => setSelectedCategory('all'),
      });
    }

    if (arePriceFiltersActive) {
      filters.push({
        key: 'price',
        label: `Price: $${priceRange.min} - $${priceRange.max}`,
        clear: () => setPriceRange({ ...priceBounds }),
      });
    }

    if (sortBy !== 'newest') {
      filters.push({
        key: 'sort',
        label: `Sort: ${sortBy.replace(/_/g, ' ')}`,
        clear: () => setSortBy('newest'),
      });
    }

    return filters;
  }, [arePriceFiltersActive, priceBounds, priceRange.max, priceRange.min, searchTerm, selectedCategory, sortBy]);

  const hasActiveFilters = activeFilters.length > 0;
  const priceSpan = Math.max(1, priceBounds.max - priceBounds.min);
  const minPercent = ((priceRange.min - priceBounds.min) / priceSpan) * 100;
  const maxPercent = ((priceRange.max - priceBounds.min) / priceSpan) * 100;

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    const fetchCatalogMeta = async () => {
      try {
        const { data } = await api.get('/products');
        if (cancelled) return;

        const list = Array.isArray(data) ? data : [];
        setCatalogProducts(list);

        const categories = Array.from(
          new Set(
            list
              .map((item) => String(item.category || '').trim())
              .filter(Boolean)
          )
        ).sort((a, b) => a.localeCompare(b));

        const prices = list.map((item) => Number(item.price)).filter((value) => Number.isFinite(value) && value >= 0);
        const min = prices.length ? Math.floor(Math.min(...prices)) : 0;
        const max = prices.length ? Math.ceil(Math.max(...prices)) : 1000;

        setCategoryOptions(categories);
        setPriceBounds({ min, max });
        setPriceRange({ min, max });
      } catch {
        if (!cancelled) {
          setCatalogProducts([]);
          setCategoryOptions([]);
          setPriceBounds({ min: 0, max: 1000 });
          setPriceRange({ min: 0, max: 1000 });
        }
      }
    };

    fetchCatalogMeta();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setLoadError('');

        const params = {};
        if (searchTerm) params.search = searchTerm;
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (arePriceFiltersActive) {
          params.minPrice = priceRange.min;
          params.maxPrice = priceRange.max;
        }
        if (sortBy) params.sort = sortBy;

        const { data } = await api.get('/products', { params });
        if (cancelled) return;

        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        if (cancelled) return;
        const message = error.userMessage || 'Failed to load products';
        setLoadError(message);
        setProducts([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [arePriceFiltersActive, priceRange.max, priceRange.min, searchTerm, selectedCategory, sortBy]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [searchTerm, selectedCategory, priceRange.min, priceRange.max, sortBy]);

  const visibleProducts = useMemo(() => {
    return products.slice(0, visibleCount);
  }, [products, visibleCount]);

  const canLoadMore = visibleCount < products.length;

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    catalogProducts.forEach((item) => {
      const key = String(item.category || '').trim();
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [catalogProducts]);

  const recommendations = useMemo(() => {
    const source = (catalogProducts.length ? catalogProducts : products).filter((item) => Number(item.stock) > 0);
    return source.slice(0, 4);
  }, [catalogProducts, products]);

  const handleMinRangeChange = (event) => {
    const value = Number(event.target.value);
    setPriceRange((prev) => ({
      ...prev,
      min: Math.min(value, prev.max),
    }));
  };

  const handleMaxRangeChange = (event) => {
    const value = Number(event.target.value);
    setPriceRange((prev) => ({
      ...prev,
      max: Math.max(value, prev.min),
    }));
  };

  const clearFilters = () => {
    setSearchInput('');
    setSelectedCategory('all');
    setSortBy('newest');
    setPriceRange({ ...priceBounds });
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      toast.error('Please log in to add items to your cart');
      return;
    }

    setAddingProductId(productId);

    try {
      await addToCart(productId, 1);
    } catch (error) {
      toast.error(error.userMessage || 'Failed to add item to cart');
    } finally {
      setAddingProductId('');
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-primary-600 to-primary-500 p-6 text-white shadow-soft sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-100">TebaMart Storefront</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Featured Products</h1>
        <p className="mt-3 max-w-2xl text-sm text-primary-50 sm:text-base">
          Discover fresh arrivals and essentials with a clean buying flow inspired by modern SaaS storefronts.
        </p>
      </div>

      <div className="card-surface border-[#f0f0f0] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] sm:p-5">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-center">
            <div className="xl:col-span-6">
              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>
              <div className="relative">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
                <input
                  id="product-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  className="h-11 w-full rounded-xl border border-secondary-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-primary-400"
                  placeholder="Search by name or description"
                />
              </div>
            </div>

            <div className="xl:col-span-3">
              <div className="flex h-11 items-center gap-2 rounded-xl border border-secondary-300 bg-white px-2">
                <span className="whitespace-nowrap pl-1 text-xs font-semibold uppercase tracking-wide text-secondary-500">
                  Sort By
                </span>
                <label htmlFor="product-sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="product-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-secondary-800 outline-none"
                >
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name: A to Z</option>
                </select>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-full rounded-lg px-2 text-sm font-medium text-secondary-500 transition hover:text-secondary-800"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="xl:col-span-3">
              <div className="relative flex h-11 items-center rounded-xl border border-secondary-300 bg-white px-3">
                <span className="pointer-events-none absolute left-3 text-[11px] font-semibold text-secondary-500">
                  ${priceRange.min}
                </span>
                <span className="pointer-events-none absolute right-3 text-[11px] font-semibold text-secondary-500">
                  ${priceRange.max}
                </span>
                <div className="relative mx-10 h-8 flex-1">
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full border border-primary-200 bg-secondary-200" />
                  <div
                    className="pointer-events-none absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-primary-500 shadow-sm"
                    style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
                  />
                  <input
                    type="range"
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={priceRange.min}
                    onChange={handleMinRangeChange}
                    className="range-slider absolute inset-x-0 top-1/2 h-2 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent"
                    aria-label="Minimum price"
                  />
                  <input
                    type="range"
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={priceRange.max}
                    onChange={handleMaxRangeChange}
                    className="range-slider absolute inset-x-0 top-1/2 h-2 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent"
                    aria-label="Maximum price"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 max-w-6xl border-b border-[#f0f0f0] pb-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
                selectedCategory === 'all'
                  ? 'border-primary-300 bg-primary-50 text-primary-700'
                  : 'border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50'
              }`}
            >
              All
            </button>
            {categoryOptions.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  selectedCategory === category
                    ? 'border-primary-300 bg-primary-50 text-primary-700'
                    : 'border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilters ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.clear}
                className="inline-flex items-center gap-2 rounded-full border border-secondary-300 bg-white px-3 py-1 text-xs font-semibold text-secondary-700 transition hover:bg-secondary-50"
              >
                <span>{filter.label}</span>
                <span aria-hidden>×</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductSkeleton key={`skeleton-${index}`} />
            ))}
          </div>
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-rose-800">Could not load products</h2>
          <p className="mt-1 text-sm text-rose-700">{loadError}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="card-surface p-6">
          <h2 className="text-lg font-semibold text-secondary-900">
            {hasActiveFilters ? 'No products match your filters' : 'No products available yet'}
          </h2>
          <p className="mt-1 text-sm text-secondary-600">
            {hasActiveFilters
              ? 'Try changing your search term, category, or price range.'
              : 'Your app is working. Add products from the backend/admin flow and they will appear here.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => {
            const isOutOfStock = Number(product.stock) <= 0;
            const isAdding = addingProductId === product._id;

            return (
              <article
                key={product._id}
                className="group overflow-hidden rounded-xl border border-secondary-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <img
                  src={product.image || FALLBACK_IMAGE}
                  alt={product.name}
                  onError={(event) => {
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="aspect-square w-full rounded-lg object-cover"
                />

                <div className="space-y-4 p-4">
                  <div className="space-y-1">
                    <h2 className="line-clamp-2 min-h-12 text-base font-semibold text-secondary-900">{product.name}</h2>
                    <p className="line-clamp-2 min-h-10 text-sm text-secondary-600">{product.description}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-lg font-extrabold text-secondary-900">${Number(product.price || 0).toFixed(2)}</p>
                    <p className="max-w-[48%] truncate text-xs font-semibold uppercase tracking-wide text-secondary-500">
                      {product.category}
                    </p>
                  </div>

                  <PrimaryButton
                    onClick={() => handleAddToCart(product._id)}
                    disabled={isAdding || isOutOfStock}
                    className="w-full"
                  >
                    {isOutOfStock ? 'Out of Stock' : isAdding ? 'Adding...' : 'Add to Cart'}
                  </PrimaryButton>
                </div>
              </article>
            );
          })}
          </div>

          {products.length > INITIAL_VISIBLE_COUNT ? (
            <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="text-sm text-secondary-600">
                Showing {Math.min(visibleCount, products.length)} of {products.length} products
              </p>
              {canLoadMore ? (
                <PrimaryButton onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}>
                  Load More
                </PrimaryButton>
              ) : (
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">All products loaded</p>
              )}
            </div>
          ) : null}
        </>
      )}

      {recommendations.length ? (
        <div className="card-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-secondary-900">Recommended For You</h2>
            <span className="text-xs font-semibold uppercase tracking-wide text-secondary-500">Popular picks</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((product) => {
              const isOutOfStock = Number(product.stock) <= 0;
              const isAdding = addingProductId === product._id;

              return (
                <article key={`rec-${product._id}`} className="rounded-xl border border-secondary-200 bg-white p-3">
                  <img
                    src={product.image || FALLBACK_IMAGE}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="aspect-[4/3] w-full rounded-lg object-cover"
                  />
                  <h3 className="mt-3 line-clamp-1 text-sm font-semibold text-secondary-900">{product.name}</h3>
                  <p className="mt-1 text-sm font-extrabold text-secondary-900">${Number(product.price || 0).toFixed(2)}</p>
                  <PrimaryButton
                    onClick={() => handleAddToCart(product._id)}
                    disabled={isAdding || isOutOfStock}
                    className="mt-3 w-full"
                  >
                    {isOutOfStock ? 'Out of Stock' : isAdding ? 'Adding...' : 'Add to Cart'}
                  </PrimaryButton>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {categoryCounts.length ? (
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-secondary-900">Browse Categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {categoryCounts.map((item) => (
              <button
                key={`category-${item.name}`}
                type="button"
                onClick={() => setSelectedCategory(item.name)}
                className="rounded-full border border-secondary-300 bg-white px-3 py-1.5 text-sm font-semibold text-secondary-700 transition hover:bg-secondary-50"
              >
                {item.name} <span className="text-secondary-500">({item.count})</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <footer className="rounded-2xl border border-secondary-200 bg-white p-6 text-sm text-secondary-700 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a href="#" className="font-medium transition hover:text-primary-600">
            About Tebamart
          </a>
          <a href="#" className="font-medium transition hover:text-primary-600">
            Customer Support
          </a>
          <a href="#" className="font-medium transition hover:text-primary-600">
            Privacy Policy
          </a>
          <p className="text-secondary-500">© 2026 Tebamart</p>
        </div>
      </footer>
    </section>
  );
}

export default HomePage;