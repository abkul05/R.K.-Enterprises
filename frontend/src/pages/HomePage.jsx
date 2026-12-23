import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { aiApi, catalogApi } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    catalogApi.categories().then(setCategories).catch(() => {});
    catalogApi
      .products({ inStockOnly: false })
      .then((list) => setProducts(list))
      .catch(() => {});
    aiApi.status().then(setAiStatus).catch(() => {});
  }, []);

  const featured = products.slice(0, 6);

  return (
    <div>
      {/* Clean, High-Impact Coffee-Themed Hero */}
      <section className="relative overflow-hidden bg-coffee-deep text-white">
        <img
          src="/images/hero-studio.jpg"
          alt="RK Enterprises cotton garment manufacturing unit"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2A1A15]/95 via-[#3B251E]/88 to-[#5D4037]/60" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-100 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                Pure Cotton Stitching &amp; Apparel Unit
              </div>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[54px]">
                <span className="text-white">RK Enterprises</span>
                <span className="mt-3 block text-2xl font-semibold leading-snug text-[#F1DFC9] sm:text-3xl">
                  Trusted Cotton Manufacturers — Crafted for Comfort, Stitched to Last.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E7D8C9] sm:text-lg">
                Direct from our manufacturing floor. Browse live stitched stock, detailed fabric GSM &amp; stitch specs, wholesale MOQ pricing, Razorpay payments, and instant Groq AI fabric advice.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/catalog" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C98E63] px-6 py-3.5 text-sm font-bold text-[#241612] shadow-lg transition hover:bg-[#D9A279]">
                  Explore Live Stock
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/ai-advisor"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white px-5 py-3.5 text-sm font-bold text-coffee-dark shadow-sm transition hover:bg-coffee-cream"
                >
                  <Sparkles className="h-4 w-4 text-coffee-medium" />
                  AI Fabric Advisor
                </Link>
                <Link
                  to="/bulk-quote"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-100/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Bulk &amp; Custom Quote
                </Link>
              </div>
            </div>

            {/* Right-Hand Founders Contact Card (single horizontal row) */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-amber-100/20 bg-[#FAF6F1]/95 p-5 text-ink shadow-2xl backdrop-blur">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-coffee-medium">
                  Our Founders
                </div>
                <div className="rk-accent-bar mt-2 mb-4 h-1 w-20 rounded-full" />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col items-start rounded-xl border border-stoneborder bg-white p-3.5 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-coffee-dark text-xs font-extrabold text-white">
                        BK
                      </div>
                      <div className="min-w-0">
                        <div className="whitespace-nowrap text-[13px] font-extrabold text-coffee-dark">
                          Bipin Kulkarni
                        </div>
                        <div className="text-[10px] font-medium text-slateink">Co-Founder</div>
                      </div>
                    </div>
                    <a
                      href="tel:+919890756204"
                      className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-coffee-medium hover:text-coffee-dark"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      9890756204
                    </a>
                  </div>

                  <div className="flex flex-col items-start rounded-xl border border-stoneborder bg-white p-3.5 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-coffee-medium text-xs font-extrabold text-white">
                        RK
                      </div>
                      <div className="min-w-0">
                        <div className="whitespace-nowrap text-[13px] font-extrabold text-coffee-dark">
                          Ravindra Kulkarni
                        </div>
                        <div className="text-[10px] font-medium text-slateink">Founder</div>
                      </div>
                    </div>
                    <a
                      href="tel:+918087769711"
                      className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-coffee-medium hover:text-coffee-dark"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      8087769711
                    </a>
                  </div>
                </div>

                <p className="mt-3.5 text-center text-[11px] font-medium text-slateink">
                  Direct contact for bulk &amp; custom stitching inquiries
                </p>
              </div>
            </aside>
          </div>
        </div>

        <div className="rk-accent-bar h-1.5 w-full bg-white" />
      </section>

      {/* 4-Step Manufacturing Trust Strip */}
      <section className="border-b border-stoneborder bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coffee-light text-coffee-dark">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">1. Cotton Craftsmanship</div>
              <div className="mt-0.5 text-xs text-slateink">Bio-washed combed cotton with double-needle, flatlock, and bar-tack finishes.</div>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coffee-light text-coffee-medium">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">2. Transparent Specs</div>
              <div className="mt-0.5 text-xs text-slateink">Exact GSM, fabric composition, zipper gauge, and live stock counts.</div>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coffee-light text-coffee-dark">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">3. Retail &amp; MOQ Bulk</div>
              <div className="mt-0.5 text-xs text-slateink">Instant wholesale savings unlock automatically with GST invoicing.</div>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-stockgreen">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">4. Fast Dispatch</div>
              <div className="mt-0.5 text-xs text-slateink">Ready-stock shipping with Razorpay checkout and status tracking.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Manufacturing Lines */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-coffee-medium">
              RK Enterprises Product Lines
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-coffee-dark sm:text-3xl">
              Core Manufacturing Categories
            </h2>
          </div>
          <Link to="/catalog" className="text-sm font-bold text-coffee-dark hover:text-coffee-medium">
            View all items →
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/catalog?category=${cat.slug}`}
              className="card group overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-coffee/35 hover:shadow-elevated"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-coffee-light">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 font-mono text-[11px] font-bold text-coffee-dark shadow">
                  {cat.productCount} SKUs
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-extrabold text-ink transition group-hover:text-coffee-dark">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slateink">{cat.description}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-coffee-medium">
                  Browse live quantities
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* AI Fabric Advisor Conversion Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2A1A15] via-[#4A322A] to-[#6B4A3D] p-8 text-white shadow-elevated sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-100">
                <Sparkles className="h-3.5 w-3.5" />
                Powered by Groq AI {aiStatus?.mode === 'LIVE' ? `· ${aiStatus.model}` : ''}
              </div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Unsure about cotton GSM, weave, or zipper gauge?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#EBDDD0]">
                Ask RK Enterprises&apos; AI Fabric &amp; Styling Advisor for instant recommendations tailored to season, corporate uniforms, retail lines, or bulk manufacturing runs.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-[#F5EBE0]">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-amber-300" />GSM &amp; shrinkage guidance</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-amber-300" />Outfit color pairings</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-amber-300" />Linked to live stock</span>
              </div>
            </div>
            <Link to="/ai-advisor" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#C98E63] px-7 py-3.5 text-sm font-bold text-[#241612] shadow-lg transition hover:bg-[#D9A279]">
              <Sparkles className="h-4 w-4" />
              Open AI Advisor
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Catalog */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-coffee-medium">
                Ready For Dispatch
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-coffee-dark sm:text-3xl">
                Live Inventory Highlights
              </h2>
            </div>
            <Link to="/catalog" className="btn-secondary py-2.5 text-xs">
              Browse Full Catalog →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
