import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  MessageCircle,
  Scissors,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { aiApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ProductCard from '../components/ProductCard';
import { extractErrorMessage } from '../utils/format';

const QUICK_PROMPTS = [
  'We need 150 smart corporate polo T-shirts for Pune summer — nothing too thin or sheer.',
  'Suggest durable chinos + office wear shoes for sales executives travelling daily.',
  'We want cotton bomber zipper jackets with brass zippers that survive winter & monsoon.',
  'Help me mix oversized tees and cargo trousers for a small college streetwear drop.',
];

export default function AiStylistPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [aiStatus, setAiStatus] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || 'all');
  const [season, setSeason] = useState('Summer');
  const [occasion, setOccasion] = useState('Corporate Uniforms');
  const [orderType, setOrderType] = useState('BULK');
  const [buyerName, setBuyerName] = useState(user?.name?.split(' ')[0] || '');
  const [cityOrClimate, setCityOrClimate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [budgetNote, setBudgetNote] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const productId = searchParams.get('productId') || null;

  useEffect(() => {
    aiApi.status().then(setAiStatus).catch(() => {});
    if (productId) {
      setPrompt('Give me honest styling advice, fabric care tips, and smart bulk suggestions for this exact item.');
    }
  }, [productId]);

  useEffect(() => {
    if (user?.name && !buyerName) {
      setBuyerName(user.name.split(' ')[0]);
    }
  }, [user, buyerName]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await aiApi.suggest({
        prompt: prompt.trim(),
        productId,
        categorySlug: categorySlug === 'all' ? null : categorySlug,
        season,
        occasion,
        orderType,
        buyerName: buyerName.trim() || null,
        cityOrClimate: cityOrClimate.trim() || null,
        quantity: quantity ? Number(quantity) : null,
        budgetNote: budgetNote.trim() || null,
      });
      setResult(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stoneborder pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-coffee-medium">
            <Sparkles className="h-3.5 w-3.5" />
            RK Enterprises Personal Textile Advisor
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-coffee-dark">
            Ask Our Fabric &amp; Styling Specialist
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slateink">
            Tell us a bit about your weather, quantity, or budget — our Groq-powered advisor gives honest, practical recommendations tailored to your exact requirement.
          </p>
        </div>
        {aiStatus && (
          <div className="flex items-center gap-2 rounded-xl border border-stoneborder bg-surface px-3.5 py-2 text-xs">
            <span className="font-medium text-slateink">Engine:</span>
            <StatusBadge status={aiStatus.mode} />
            <span className="font-mono text-[11px] text-slateink">{aiStatus.model}</span>
          </div>
        )}
      </div>

      {aiStatus?.mode === 'DEMO' && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Demo Mode active:</strong> Add your <code className="font-mono">GROQ_API_KEY</code> to <code className="font-mono">.env</code> to switch to live Groq advice (<code className="font-mono">openai/gpt-oss-120b</code>).
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6 lg:col-span-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-coffee-dark">
              Tell us what you&apos;re planning *
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I'm sourcing 120 dark cotton polo tees and chinos for our Pune field staff. Want something breathable that still looks sharp after 20 washes..."
              className="input-field mt-1.5"
              required
            />
          </div>

          {/* Personalization fields */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-stoneborder bg-coffee-cream/50 p-3.5">
            <div className="col-span-2 text-[10px] font-bold uppercase tracking-wider text-coffee-medium">
              Personalize Your Advice (Optional)
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slateink">Your Name</label>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g., Rohit"
                className="input-field mt-1 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slateink">City / Weather</label>
              <input
                type="text"
                value={cityOrClimate}
                onChange={(e) => setCityOrClimate(e.target.value)}
                placeholder="e.g., Mumbai humid"
                className="input-field mt-1 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slateink">Approx. Qty</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 150"
                className="input-field mt-1 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slateink">Budget Hint</label>
              <input
                type="text"
                value={budgetNote}
                onChange={(e) => setBudgetNote(e.target.value)}
                placeholder="e.g., ₹400/pc"
                className="input-field mt-1 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slateink">Category</label>
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="input-field mt-1">
                <option value="all">All Lines</option>
                <option value="t-shirts">Men&apos;s T-Shirts</option>
                <option value="trousers">Men&apos;s Trousers</option>
                <option value="zippers">Zippers &amp; Zipper Jackets</option>
                <option value="office-shoes">Office Wear Shoes</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slateink">Season</label>
              <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-field mt-1">
                <option>Summer</option>
                <option>Monsoon</option>
                <option>Winter</option>
                <option>All-Season</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slateink">Occasion</label>
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="input-field mt-1">
                <option>Corporate Uniforms</option>
                <option>Retail / Streetwear</option>
                <option>Industrial Workwear</option>
                <option>Smart Casual Office</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slateink">Order Type</label>
              <select value={orderType} onChange={(e) => setOrderType(e.target.value)} className="input-field mt-1">
                <option value="BULK">B2B Bulk Run</option>
                <option value="RETAIL">Retail / Personal</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-brass w-full py-3">
            <Sparkles className="h-4 w-4" />
            {loading ? 'Writing your personalized advice...' : 'Get Personal Fabric Advice'}
          </button>

          <div className="border-t border-stoneborder pt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slateink">Try Asking</div>
            <div className="mt-2 flex flex-col gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrompt(q)}
                  className="rounded-lg border border-stoneborder bg-coffee-cream/60 px-3 py-2 text-left text-xs text-slateink transition hover:border-coffee/35 hover:text-coffee-dark"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Results */}
        <div className="lg:col-span-7">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
          )}

          {!result ? (
            <div className="card flex min-h-[420px] flex-col items-center justify-center p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coffee-light text-coffee-dark">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-coffee-dark">
                Honest advice from the stitching floor
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slateink">
                Share your use case, weather, or rough budget on the left. We&apos;ll give you a personal, practical breakdown — what to pick, what to skip, and exact RK Enterprises items that fit.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="card overflow-hidden">
                <div className="rk-accent-bar h-1 w-full" />
                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-coffee-medium">
                      Personal Advisory Note · RK Enterprises
                    </span>
                    <StatusBadge status={result.mode} />
                  </div>

                  {/* Warm greeting & conversational summary */}
                  {result.greetingLine && (
                    <h2 className="mt-3 text-xl font-extrabold leading-snug text-coffee-dark">
                      {result.greetingLine}
                    </h2>
                  )}
                  <p className="mt-2.5 text-sm leading-relaxed text-ink">
                    {result.summary}
                  </p>

                  {/* Honest Trade-Off Callout */}
                  {result.watchOutFor && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-950">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <div>
                        <div className="font-bold uppercase tracking-wide text-amber-900">
                          One Thing to Watch Out For
                        </div>
                        <p className="mt-0.5 leading-relaxed">{result.watchOutFor}</p>
                      </div>
                    </div>
                  )}

                  {/* GSM / Construction */}
                  <div className="mt-4 rounded-xl border border-coffee/20 bg-coffee-cream p-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-coffee-dark">
                      Our Take on GSM, Gauge &amp; Build
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink">{result.gsmGuidance}</p>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-stoneborder bg-white p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase text-coffee-dark">
                        <Layers className="h-4 w-4 text-coffee-medium" />
                        Best Picks for You
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slateink">
                        {result.recommendedFabrics?.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stockgreen" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-stoneborder bg-white p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase text-coffee-dark">
                        <Scissors className="h-4 w-4 text-coffee-medium" />
                        Quality Details That Matter
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slateink">
                        {result.stitchingFeatures?.map((s) => (
                          <li key={s} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stockgreen" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-coffee-dark">
                      <Shirt className="h-4 w-4 text-coffee-medium" />
                      Outfit Combinations Worth Trying
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {result.stylingPairings?.map((pair) => (
                        <div key={pair} className="rounded-xl border border-stoneborder bg-coffee-cream/60 px-3.5 py-2.5 text-xs font-medium text-ink">
                          {pair}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-stoneborder pt-4 sm:grid-cols-2 text-xs">
                    <div>
                      <div className="font-bold text-coffee-dark">Keeping It Looking Fresh</div>
                      <p className="mt-1 leading-relaxed text-slateink">{result.careAndDurability}</p>
                    </div>
                    <div>
                      <div className="font-bold text-coffee-dark">Smart Ordering / Cost Tip</div>
                      <p className="mt-1 leading-relaxed text-slateink">{result.bulkManufacturingTip}</p>
                    </div>
                  </div>

                  {/* Warm Sign-Off + Action */}
                  {result.closingNote && (
                    <div className="mt-5 rounded-xl bg-coffee-deep p-4 text-xs leading-relaxed text-[#F1DFC9]">
                      <p>{result.closingNote}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link to="/bulk-quote" className="inline-flex items-center gap-1.5 rounded-lg bg-[#C98E63] px-3.5 py-1.5 text-xs font-bold text-[#241612] hover:bg-[#D9A279]">
                          Request Custom Quote
                        </Link>
                        <a
                          href={'https://wa.me/918087769711?text=' + encodeURIComponent(`Hello Ravindra ji, I got advice from the RK Enterprises AI Advisor and would like to discuss: ${prompt}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#22c55e]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Chat on WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {result.matchedProducts?.length > 0 && (
                <div>
                  <h3 className="mb-3 text-base font-extrabold text-coffee-dark">
                    From Our Ready Stock
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {result.matchedProducts.slice(0, 2).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
