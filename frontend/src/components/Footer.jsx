import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stoneborder bg-ink text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brass text-xs font-extrabold text-white">
              RK
            </div>
            <span className="text-sm font-extrabold tracking-tight text-white">
              RK ENTERPRISES
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
            Dedicated stitching and garment manufacturing unit supplying men&apos;s T-shirts, tailored trousers, zip-up outerwear, and industrial-grade zippers across India.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Catalog &amp; Tools</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/catalog?category=t-shirts" className="hover:text-white">Men&apos;s T-Shirts</Link></li>
            <li><Link to="/catalog?category=trousers" className="hover:text-white">Men&apos;s Trousers</Link></li>
            <li><Link to="/catalog?category=zippers" className="hover:text-white">Zippers &amp; Zip-Up Wear</Link></li>
            <li><Link to="/ai-advisor" className="hover:text-white">Groq AI Fabric Advisor</Link></li>
            <li><Link to="/bulk-quote" className="hover:text-white">B2B Custom Stitching Quotes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Manufacturing Desk</h4>
          <p className="mt-3 text-xs text-slate-400">
            GST-compliant invoicing • MOQ wholesale pricing • Razorpay-secured checkout
          </p>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            orders@rkenterprises.in
          </p>
          <p className="mt-4 text-[11px] text-slate-500">
            © {new Date().getFullYear()} RK Enterprises. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
