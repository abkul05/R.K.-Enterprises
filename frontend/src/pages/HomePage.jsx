import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { catalogApi } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    catalogApi.categories().then(setCategories).catch(() => {});
    catalogApi
      .products({ inStockOnly: false })
      .then((list) => setFeatured(list.slice(0, 6)))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stoneborder bg-ink text-white">
        <img
          src="/images/hero-studio.jpg"
          alt="RK Enterprises manufacturing floor"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-300 backdrop-blur">
              Precision Stitching &amp; Apparel Unit
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Men&apos;s T-Shirts, Tailored Trousers &amp; Industrial Zippers.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Direct from RK Enterprises&apos; production floor. Browse live stitched inventory, fabric GSM specs, retail &amp; MOQ wholesale pricing, or get instant fabric advice from our Groq AI advisor.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog" className="btn-brass px-6 py-3">
                Explore Live Stock
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/ai-advisor"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                Ask AI Fabric Advisor
              </Link>
              <Link
                to="/bulk-quote"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-slate-200 underline-offset-4 hover:text-white hover:underline"
              >
                Request Custom Bulk Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Strip */}
      <section className="border-b border-stoneborder bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <Boxes className="mt-0.5 h-5 w-5 shrink-0 text-brass" />
            <div>
              <div className="text-sm font-bold text-ink">Retail &amp; B2B Wholesale</div>
              <div className="text-xs text-slateink">Automatic MOQ bulk pricing unlocks right in your cart with GST invoicing.</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-stockgreen" />
            <div>
              <div className="text-sm font-bold text-ink">Transparent Stitch Specs</div>
              <div className="text-xs text-slateink">Every SKU lists GSM, fabric blend, stitch finish, fit, and real-time quantity.</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
            <div>
              <div className="text-sm font-bold text-ink">Razorpay &amp; Groq AI Built-In</div>
              <div className="text-xs text-slateink">Verified INR payments plus instant fabric &amp; styling guidance before you order.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">Manufacturing Lines</h2>
            <p className="mt-1 text-sm text-slateink">Core product categories ready for immediate dispatch or custom batch runs.</p>
          </div>
          <Link to="/catalog" className="hidden text-sm font-semibold text-brass-dark hover:underline sm:inline-flex">
            View all items →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/catalog?category=${cat.slug}`}
              className="card group overflow-hidden transition hover:border-brass/40 hover:shadow-sm"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F4F2ED]">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-ink">{cat.name}</h3>
                  <span className="font-mono text-xs font-semibold text-brass-dark">
                    {cat.productCount} SKUs
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slateink">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Catalog */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink">Live Inventory Highlights</h2>
              <p className="mt-1 text-sm text-slateink">Ready-to-ship stitched garments and zipper hardware with real-time quantities.</p>
            </div>
            <Link to="/catalog" className="btn-secondary py-2 text-xs">
              Browse Full Catalog
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
