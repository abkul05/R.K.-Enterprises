import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Package } from 'lucide-react';

const CLIENTS = [
  {
    name: 'Godrej',
    group: 'Corporate',
    sector: 'Consumer & Industrial',
    monogram: 'G',
    suppliedItems: 'Cotton Pique Polos, Staff T-Shirts & Twill Trousers',
    highlight: 'Batch-consistent reactive dyeing & corporate embroidery readiness',
    accent: 'from-[#3B251E] to-[#5D4037]',
  },
  {
    name: 'Symbiosis',
    group: 'Education',
    sector: 'Universities & Institutions',
    monogram: 'S',
    suppliedItems: 'Event Crew Tees, Campus Hoodies & Zip-Up Apparel',
    highlight: 'Pre-shrunk 180–220 GSM combed cotton for high-volume seasonal runs',
    accent: 'from-[#5D4037] to-[#8D5B3C]',
  },
  {
    name: 'John Deere',
    group: 'Industrial',
    sector: 'Agri & Heavy Manufacturing',
    monogram: 'JD',
    suppliedItems: 'Ripstop Utility Cargo Trousers & Brass Metal Zippers',
    highlight: 'Bar-tack reinforced stress seams & corrosion-resistant No.5 hardware',
    accent: 'from-[#2E4D3B] to-[#3E6B50]',
  },
  {
    name: 'Tata Motors',
    group: 'Industrial',
    sector: 'Automotive & Assembly',
    monogram: 'TM',
    suppliedItems: 'Workwear Polos, Twill Chinos & Trouser Fly Zippers',
    highlight: 'Durable twin-needle stitching built for frequent industrial laundering',
    accent: 'from-[#3B251E] to-[#6B4A3D]',
  },
  {
    name: 'Bajaj Auto',
    group: 'Industrial',
    sector: 'Automotive Manufacturing',
    monogram: 'BA',
    suppliedItems: 'Heavy-Duty Work Trousers & Bulk Cotton Crew Tees',
    highlight: 'Reliable MOQ scheduling with GST-compliant B2B dispatch',
    accent: 'from-[#4A322A] to-[#795548]',
  },
  {
    name: 'Kirloskar',
    group: 'Corporate',
    sector: 'Engineering & Energy',
    monogram: 'K',
    suppliedItems: 'Executive Pique Polos & Custom Full-Zip Fleece Wear',
    highlight: 'Anti-curl collars and matched zipper dye lots across full orders',
    accent: 'from-[#2A1A15] to-[#5D4037]',
  },
];

const TABS = ['All', 'Industrial', 'Corporate', 'Education'];

export default function ClientsPage() {
  const [activeTab, setActiveTab] = useState('All');

  const filtered =
    activeTab === 'All' ? CLIENTS : CLIENTS.filter((c) => c.group === activeTab);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-stoneborder pb-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-coffee-medium">
          <Building2 className="h-3.5 w-3.5" />
          RK Enterprises · Supply Network
        </div>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-coffee-dark sm:text-4xl">
          Companies We Supply To
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slateink">
          From corporate cotton apparel and campus collections to rugged workwear and industrial zippers, RK Enterprises delivers dependable stitching quality across leading enterprises.
        </p>

        {/* Sector Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeTab === tab
                  ? 'bg-coffee-dark text-white shadow-sm'
                  : 'border border-stoneborder bg-white text-slateink hover:border-coffee/30 hover:text-coffee-dark'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Client Cards */}
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((client) => (
          <div
            key={client.name}
            className="card flex flex-col p-6 transition duration-300 hover:-translate-y-0.5 hover:border-coffee/35 hover:shadow-elevated"
          >
            <div className="flex items-center gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${client.accent} text-base font-extrabold tracking-tight text-white shadow-sm`}
              >
                {client.monogram}
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-coffee-dark">{client.name}</h2>
                <div className="text-xs font-semibold text-coffee-medium">{client.sector}</div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-stoneborder bg-coffee-cream p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-coffee-dark">
                <Package className="h-3.5 w-3.5 text-coffee-medium" />
                Materials Supplied
              </div>
              <p className="mt-1 text-xs font-medium leading-relaxed text-ink">
                {client.suppliedItems}
              </p>
            </div>

            <div className="mt-3.5 flex items-start gap-2 text-xs leading-relaxed text-slateink">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stockgreen" />
              <span>{client.highlight}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom B2B CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#2A1A15] via-[#4A322A] to-[#6B4A3D] p-8 text-white shadow-elevated sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Looking for a reliable cotton stitching &amp; zipper partner?
          </h3>
          <p className="mt-1.5 max-w-xl text-sm text-[#EBDDD0]">
            Share your required GSM, sizes, and quantity for custom MOQ pricing and GST-compliant invoicing.
          </p>
        </div>
        <Link
          to="/bulk-quote"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C98E63] px-6 py-3 text-sm font-bold text-[#241612] shadow-lg transition hover:bg-[#D9A279]"
        >
          Request B2B Quote
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
