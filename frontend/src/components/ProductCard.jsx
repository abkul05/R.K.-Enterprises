import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brass/40 hover:shadow-sm"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F2ED]">
        <img
          src={product.imageUrl || '/images/cat-tshirts.jpg'}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur">
            {product.sku}
          </span>
          {product.hasLowStock && (
            <span className="rounded-md bg-amber-500/95 px-2 py-0.5 text-[10px] font-semibold text-white">
              Low Stock Variant
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-brass-dark">
          <span>{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 font-mono text-stockgreen">
            <PackageCheck className="h-3.5 w-3.5" />
            {product.totalAvailable} in stock
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-bold leading-snug text-ink group-hover:text-brass-dark">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slateink">
          {product.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.gsm && <span className="spec-pill">{product.gsm} GSM</span>}
          {product.fitOrType && <span className="spec-pill">{product.fitOrType}</span>}
          {product.fabricType && <span className="spec-pill">{product.fabricType.split(' ').slice(0, 2).join(' ')}</span>}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-stoneborder pt-3.5 mt-4">
          <div>
            <div className="text-[11px] text-slateink">Retail / Unit</div>
            <div className="text-lg font-extrabold text-ink">{formatINR(product.retailPrice)}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-medium text-brass-dark">Bulk (MOQ {product.moq})</div>
            <div className="inline-flex items-center gap-1 font-mono text-sm font-bold text-brass-dark">
              {formatINR(product.bulkPrice)}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
