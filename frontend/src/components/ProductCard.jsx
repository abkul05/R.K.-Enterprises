import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function ProductCard({ product }) {
  const bulkSavingsPct =
    Number(product.retailPrice) > 0
      ? Math.round((1 - Number(product.bulkPrice) / Number(product.retailPrice)) * 100)
      : 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-rknavy/35 hover:shadow-elevated"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl || '/images/cat-tshirts.jpg'}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-md bg-rknavy-dark/90 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide text-white backdrop-blur">
            {product.sku}
          </span>
          {bulkSavingsPct > 0 && (
            <span className="rounded-md bg-rkred px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              Save {bulkSavingsPct}% Bulk
            </span>
          )}
        </div>
        {product.hasLowStock && (
          <div className="absolute bottom-2.5 left-3">
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
              Low Stock Variant
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
          <span className="text-rknavy">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-stockgreen">
            <PackageCheck className="h-3.5 w-3.5" />
            {product.totalAvailable} ready
          </span>
        </div>

        <h3 className="mt-2 text-base font-extrabold leading-snug text-ink transition group-hover:text-rknavy">
          {product.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slateink">
          {product.description}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {product.gsm && <span className="spec-pill border-rknavy/15 bg-rknavy-light/50 text-rknavy-dark">{product.gsm} GSM</span>}
          {product.fitOrType && <span className="spec-pill">{product.fitOrType}</span>}
          {product.fabricType && <span className="spec-pill">{product.fabricType.split(' ').slice(0, 2).join(' ')}</span>}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-stoneborder pt-4 mt-4">
          <div>
            <div className="text-[11px] font-medium text-slateink">Retail / Unit</div>
            <div className="text-xl font-extrabold text-ink">{formatINR(product.retailPrice)}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-rkred">Bulk (MOQ {product.moq}+)</div>
            <div className="inline-flex items-center gap-1 font-mono text-base font-extrabold text-rknavy">
              {formatINR(product.bulkPrice)}
              <ArrowRight className="h-4 w-4 text-rkred transition group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
