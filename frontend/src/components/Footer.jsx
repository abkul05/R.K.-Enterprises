import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-20 bg-rknavy-dark text-slate-300">
      <div className="rk-accent-bar h-1.5 w-full" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <div className="inline-block rounded-2xl bg-white p-3.5 shadow-lg">
            <BrandLogo size="md" showTagline={false} />
          </div>
          <div className="mt-4 text-sm font-extrabold tracking-tight text-white">
            RK <span className="text-[#D9A279]">ENTERPRISES</span>
          </div>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#D8C7B8]">
            Dedicated cotton garment stitching and manufacturing unit supplying men&apos;s T-shirts, tailored trousers, zip-up outerwear, and industrial-grade zippers across India.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Product Lines &amp; Tools</h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li><Link to="/catalog?category=t-shirts" className="hover:text-white">Men&apos;s T-Shirts</Link></li>
            <li><Link to="/catalog?category=trousers" className="hover:text-white">Men&apos;s Trousers</Link></li>
            <li><Link to="/catalog?category=zippers" className="hover:text-white">Zippers &amp; Zipper Jackets</Link></li>
            <li><Link to="/catalog?category=office-shoes" className="hover:text-white">Office Wear Shoes</Link></li>
            <li><Link to="/clients" className="hover:text-white">Our Clients</Link></li>
            <li><Link to="/ai-advisor" className="font-semibold text-[#E8B892] hover:text-white">Groq AI Fabric Advisor →</Link></li>
            <li><Link to="/bulk-quote" className="hover:text-white">B2B Custom Stitching Quotes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Manufacturing Desk</h4>
          <p className="mt-4 text-xs leading-relaxed text-slate-300/90">
            GST-compliant B2B invoicing • Automatic MOQ wholesale rates • Razorpay-verified checkout
          </p>
          <p className="mt-3 font-mono text-xs font-medium text-white">
            orders@rkenterprises.in
          </p>
          <p className="mt-5 text-[11px] text-slate-400">
            © {new Date().getFullYear()} RK Enterprises. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
