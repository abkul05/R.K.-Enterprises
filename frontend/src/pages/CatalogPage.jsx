import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { catalogApi } from '../api/client';
import ProductCard from '../components/ProductCard';
import { extractErrorMessage } from '../utils/format';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || 'all';
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minGsm, setMinGsm] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    catalogApi.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = {};
    if (category && category !== 'all') params.category = category;
    if (search.trim()) params.search = search.trim();
    if (minGsm) params.minGsm = Number(minGsm);
    if (inStockOnly) params.inStockOnly = true;

    catalogApi
      .products(params)
      .then(setProducts)
      .catch((err) => setError(extractErrorMessage(err, 'Unable to load catalog from backend API.')))
      .finally(() => setLoading(false));
  }, [category, search, minGsm, inStockOnly]);

  const setCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stoneborder pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Stitched Catalog &amp; Stock</h1>
          <p className="mt-1 text-sm text-slateink">
            Compare fabric GSM, stitching specs, available variant quantities, and retail vs. MOQ bulk rates.
          </p>
        </div>
        <div className="font-mono text-xs font-medium text-slateink">
          {products.length} {products.length === 1 ? 'item' : 'items'} listed
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              category === 'all'
                ? 'bg-ink text-white'
                : 'border border-stoneborder bg-surface text-slateink hover:text-ink'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setCategory(cat.slug)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                category === cat.slug
                  ? 'bg-ink text-white'
                  : 'border border-stoneborder bg-surface text-slateink hover:text-ink'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, fabric, fit..."
              className="input-field py-2 pl-9"
            />
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-stoneborder bg-white px-2.5 py-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slateink" />
            <select
              value={minGsm}
              onChange={(e) => setMinGsm(e.target.value)}
              className="bg-transparent text-xs font-medium text-ink focus:outline-none"
            >
              <option value="">Any GSM</option>
              <option value="180">180+ GSM</option>
              <option value="220">220+ GSM</option>
              <option value="280">280+ GSM</option>
              <option value="310">310+ GSM</option>
            </select>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stoneborder bg-white px-3 py-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-slate-300 text-brass focus:ring-brass"
            />
            In stock only
          </label>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card h-96 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="card mt-10 p-12 text-center">
          <p className="text-base font-bold text-ink">No matching items found</p>
          <p className="mt-1 text-sm text-slateink">Try clearing filters or search terms.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
