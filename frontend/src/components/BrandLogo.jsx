export default function BrandLogo({ size = 'md', showTagline = true, framed = false }) {
  const imgHeight = {
    sm: 'h-9',
    md: 'h-11',
    lg: 'h-16 sm:h-20',
    xl: 'h-24 sm:h-28',
  }[size] || 'h-11';

  const content = (
    <div className="flex items-center gap-3">
      <img
        src="/images/rk-logo.jpg"
        alt="RK Enterprises Logo"
        className={`${imgHeight} w-auto object-contain mix-blend-multiply`}
      />
      {showTagline && (
        <div className="hidden border-l border-stoneborder pl-3 sm:block">
          <div className="text-sm font-extrabold leading-none tracking-tight text-rknavy-dark">
            RK <span className="text-rkred">ENTERPRISES</span>
          </div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slateink">
            Stitching &amp; Apparel Unit
          </div>
        </div>
      )}
    </div>
  );

  if (framed) {
    return (
      <div className="inline-flex flex-col items-center rounded-2xl border border-stoneborder bg-white px-6 py-4 shadow-elevated">
        <img
          src="/images/rk-logo.jpg"
          alt="RK Enterprises Logo"
          className={`${imgHeight} w-auto object-contain`}
        />
        {showTagline && (
          <div className="mt-2 border-t border-stoneborder pt-2 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-slateink">
            Precision Stitching &amp; Manufacturing
          </div>
        )}
      </div>
    );
  }

  return content;
}
