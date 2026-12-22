import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import BrandLogo from './BrandLogo';

const WHATSAPP_CONTACTS = [
  {
    name: 'Ravindra Kulkarni',
    role: 'Founder',
    phone: '8087769711',
    href: 'https://wa.me/918087769711?text=' +
      encodeURIComponent('Hello Ravindra ji, I would like to inquire about RK Enterprises products.'),
  },
  {
    name: 'Bipin Kulkarni',
    role: 'Co-Founder',
    phone: '9890756204',
    href: 'https://wa.me/919890756204?text=' +
      encodeURIComponent('Hello Bipin ji, I would like to inquire about RK Enterprises products.'),
  },
];

export default function Footer() {
  return (
    <footer className="mt-20 bg-rknavy-dark text-slate-300">
      <div className="rk-accent-bar h-1.5 w-full" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div>
          <div className="inline-block rounded-2xl bg-white p-3.5 shadow-lg">
            <BrandLogo size="md" showTagline={false} />
          </div>
          <div className="mt-4 text-sm font-extrabold tracking-tight text-white">
            RK <span className="text-[#D9A279]">ENTERPRISES</span>
          </div>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#D8C7B8]">
            Dedicated cotton garment stitching and manufacturing unit supplying men&apos;s T-shirts, tailored trousers, zipper jackets, and office wear shoes across India.
          </p>
        </div>

        {/* Links */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">
            Product Lines &amp; Tools
          </h4>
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

        {/* WhatsApp Support */}
        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white">
            <MessageCircle className="h-4 w-4 text-[#25D366]" />
            WhatsApp Support
          </h4>
          <p className="mt-2.5 text-xs text-[#D8C7B8]">
            Tap directly to chat with our founders on WhatsApp for quick quotes &amp; inquiries.
          </p>
          <div className="mt-3.5 space-y-2.5">
            {WHATSAPP_CONTACTS.map((c) => (
              <a
                key={c.phone}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 px-3.5 py-2.5 text-left transition hover:border-[#25D366]/70 hover:bg-[#25D366]/20"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[#111827] shadow-sm">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-white">
                    {c.name} <span className="font-medium text-[#D8C7B8]">({c.role})</span>
                  </span>
                  <span className="block font-mono text-xs font-bold text-[#7EF0A8]">
                    +91 {c.phone}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Desk */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">
            Manufacturing Desk
          </h4>
          <p className="mt-4 text-xs leading-relaxed text-[#D8C7B8]">
            GST-compliant B2B invoicing • Automatic MOQ wholesale rates • Razorpay-verified checkout
          </p>
          <p className="mt-3 font-mono text-xs font-medium text-white">
            orders@rkenterprises.in
          </p>
          <p className="mt-5 text-[11px] text-slate-400">
            © {new Date().getFullYear()} RK Enterprises. All rights reserved. ·{' '}
            <Link to="/admin/login" className="underline underline-offset-2 hover:text-white">
              Admin Portal
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
