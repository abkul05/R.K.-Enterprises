import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Layers, Scissors, Shirt, Sparkles } from 'lucide-react';
import { aiApi } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import ProductCard from '../components/ProductCard';
import { extractErrorMessage } from '../utils/format';

const QUICK_PROMPTS = [
  'Best breathable fabric & GSM for bulk summer men’s T-shirts with screen printing',
  'Which cotton twill and fly zipper work best for corporate slim chinos?',
  'Recommend zipper gauge and fleece pairing for winter full-zip hoodies',
  'Suggest coordinated color pairings using oversized tees and ripstop cargos',
];

export default function AiStylistPage() {
  const [searchParams] = useSearchParams();
  const [aiStatus, setAiStatus] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || 'all');
  const [season, setSeason] = useState('Summer');
  const [occasion, setOccasion] = useState('Retail / Streetwear');
  const [orderType, setOrderType] = useState('BULK');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const productId = searchParams.get('productId') || null;

  useEffect(() => {
    aiApi.status().then(setAiStatus).catch(() => {});
    if (productId) {
      setPrompt('Suggest ideal fabric care, styling pairings, and bulk manufacturing tips for this item.');
    }
  }, [productId]);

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
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brass-dark">
            <Sparkles className="h-3.5 w-3.5" />
            Groq AI Powered Advisor
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">
            Fabric, GSM &amp; Styling Advisor
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slateink">
            Ask our manufacturing advisor for fabric selection, GSM guidance, zipper gauges, stitching QC features, and complete men&apos;s outfit pairings linked to live RK Enterprises stock.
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
          <strong>Demo Mode active:</strong> Add your <code className="font-mono">GROQ_API_KEY</code> to <code className="font-mono">.env</code> to switch seamlessly to live Groq LLM suggestions (<code className="font-mono">openai/gpt-oss-120b</code>). Right now our structured textile rule engine responds immediately.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6 lg:col-span-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slateink">
              What are you stitching or styling?
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I want to manufacture 200 men's polo T-shirts for a summer corporate event paired with dark chinos..."
              className="input-field mt-1.5"
              required
            />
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
              <label className="text-xs font-semibold text-slateink">Occasion / Segment</label>
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="input-field mt-1">
                <option>Retail / Streetwear</option>
                <option>Corporate Uniforms</option>
                <option>Industrial Workwear</option>
                <option>Smart Casual</option>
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
            {loading ? 'Analyzing fabrics & specs...' : 'Generate Fabric & Style Plan'}
          </button>

          <div className="border-t border-stoneborder pt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slateink">Quick Prompts</div>
            <div className="mt-2 flex flex-col gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrompt(q)}
                  className="rounded-lg border border-stoneborder bg-canvas px-3 py-2 text-left text-xs text-slateink transition hover:border-brass/40 hover:text-ink"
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
            <div className="card flex min-h-[360px] flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brass-light text-brass-dark">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Ready for your textile brief</h3>
              <p className="mt-1 max-w-md text-sm text-slateink">
                Describe your garment, climate, or buyer segment to get fabric &amp; GSM specs, zipper recommendations, stitching QC checkpoints, and matching RK Enterprises stock.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="card p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brass-dark">Advisor Recommendation</span>
                  <StatusBadge status={result.mode} />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">{result.summary}</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-stoneborder bg-canvas p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-ink">
                      <Layers className="h-4 w-4 text-brass" />
                      Recommended Fabrics
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slateink">
                      {result.recommendedFabrics?.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stockgreen" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-stoneborder bg-canvas p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-ink">
                      <Scissors className="h-4 w-4 text-brass" />
                      Stitching &amp; Hardware Specs
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slateink">
                      {result.stitchingFeatures?.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stockgreen" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-brass/25 bg-brass-light/50 p-4">
                  <div className="text-xs font-bold uppercase tracking-wide text-brass-dark">GSM / Zipper Gauge Guidance</div>
                  <p className="mt-1 text-xs leading-relaxed text-ink">{result.gsmGuidance}</p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-ink">
                    <Shirt className="h-4 w-4 text-brass" />
                    Styling Pairings
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.stylingPairings?.map((pair) => (
                      <span key={pair} className="rounded-lg border border-stoneborder bg-white px-3 py-1.5 text-xs text-ink">
                        {pair}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 border-t border-stoneborder pt-4 sm:grid-cols-2 text-xs">
                  <div>
                    <div className="font-bold text-ink">Care &amp; Durability</div>
                    <p className="mt-1 text-slateink">{result.careAndDurability}</p>
                  </div>
                  <div>
                    <div className="font-bold text-ink">Bulk Manufacturing Tip</div>
                    <p className="mt-1 text-slateink">{result.bulkManufacturingTip}</p>
                  </div>
                </div>
              </div>

              {result.matchedProducts?.length > 0 && (
                <div>
                  <h3 className="mb-3 text-base font-bold text-ink">Matching RK Enterprises Stock</h3>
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
