import { useState } from 'react';
import { Check, Copy, ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { KemenagLogo } from './BaliOrnament';

export const BDK_OFFICE_INFO = {
  name: 'Balai Diklat Keagamaan Denpasar',
  ministry: 'Kementerian Agama Republik Indonesia',
  mainAddress:
    'Jl. Raya Mengwi KM. 14 / Jl. Raya Beringkit, Br. Batulumbung, Mengwitani, Kec. Mengwi, Kabupaten Badung, Bali 80351',
  campus2Note: 'Jl. Bukit Tinggi / Jl. Raya Beringkit, Mengwitani, Kec. Mengwi, Badung, Bali 80351',
  phone: '(0361) 7473815 · 0811-398-660',
  email: 'badiklatdenpasar@kemenag.go.id',
  website: 'https://bdkdenpasar.kemenag.go.id',
  websiteLabel: 'bdkdenpasar.kemenag.go.id',
  placeUrl:
    'https://www.meta.ai/places/290272996649164?ref=CF55955E-CF5B-48C5-AADD-E982A3B6F30A',
  // Verified Mengwitani / Jl. Raya Mengwi KM 14, Badung, Bali via OpenStreetMap Nominatim
  osmEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=115.1580%2C-8.5720%2C115.1820%2C-8.5540&layer=mapnik&marker=-8.563287%2C115.168122',
  osmFullUrl:
    'https://www.openstreetmap.org/?mlat=-8.563287&mlon=115.168122#map=16/-8.563287/115.168122',
} as const;

interface OfficeLocationCardProps {
  compact?: boolean;
}

export function OfficeLocationCard({ compact = false }: OfficeLocationCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `${BDK_OFFICE_INFO.name} — ${BDK_OFFICE_INFO.mainAddress}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API may be restricted in some sandboxed contexts
    }
  };

  return (
    <section
      aria-label="Alamat dan Peta Lokasi Balai Diklat Keagamaan Denpasar"
      className="bg-white border border-[#D8E1DB] border-t-[3px] border-t-[#C9A227] rounded-2xl overflow-hidden"
    >
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch ${
          compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
        }`}
      >
        {/* Left: Official Address & Contact Details */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <KemenagLogo className={compact ? 'w-11 h-11' : 'w-12 h-12'} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[#85660C]">
                  ALAMAT &amp; PETA LOKASI
                </p>
                <h2
                  className={`${
                    compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                  } font-bold font-display text-[#1A1A1A] leading-snug`}
                >
                  {BDK_OFFICE_INFO.name}
                </h2>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-[13.5px] text-[#1A1A1A]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0E7A3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold text-[#0A5A2E]">Kantor Utama / Kawasan Beringkit</p>
                  <p className="text-[#5A5A5A] leading-relaxed">{BDK_OFFICE_INFO.mainAddress}</p>
                  <p className="text-[11.5px] text-[#5A5A5A] leading-relaxed">
                    <span className="font-semibold text-[#1A1A1A]">Kampus II:</span>{' '}
                    {BDK_OFFICE_INFO.campus2Note}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E5ECE7] text-xs">
                <div className="flex items-center gap-2 text-[#5A5A5A]">
                  <Phone className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
                  <span className="truncate">{BDK_OFFICE_INFO.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[#5A5A5A]">
                  <Mail className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${BDK_OFFICE_INFO.email}`}
                    className="text-[#0E7A3E] hover:underline truncate"
                  >
                    {BDK_OFFICE_INFO.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-[#5A5A5A] sm:col-span-2">
                  <Globe className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
                  <a
                    href={BDK_OFFICE_INFO.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0E7A3E] hover:underline font-medium truncate"
                  >
                    {BDK_OFFICE_INFO.websiteLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <a
              href={BDK_OFFICE_INFO.placeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F4E3A1]" aria-hidden="true" />
              <span>Buka Info Lokasi</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={BDK_OFFICE_INFO.osmFullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white border border-[#0E7A3E] text-[#0E7A3E] hover:bg-[#F1F8F4] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Buka Peta Penuh</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#F3F6F4] hover:bg-[#E6F3EB] border border-[#C6D4CB] text-[#1A1A1A] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1E9E4A]" aria-hidden="true" />
                  <span className="text-[#0A5A2E] font-semibold">Alamat Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#5A5A5A]" aria-hidden="true" />
                  <span>Salin Alamat</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Interactive OpenStreetMap Embed (no Google Maps API key required) */}
        <div className="lg:col-span-6 flex flex-col gap-1.5">
          <div
            className={`w-full ${
              compact ? 'h-[230px] sm:h-[250px]' : 'h-[260px] sm:h-[300px]'
            } rounded-xl overflow-hidden border border-[#C6D4CB] bg-[#EDF2EE]`}
          >
            <iframe
              title="Peta Lokasi Balai Diklat Keagamaan Denpasar - Mengwitani, Badung, Bali"
              src={BDK_OFFICE_INFO.osmEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="text-[11px] text-[#5A5A5A] flex items-center justify-between gap-2">
            <span>Area Mengwitani · Kec. Mengwi, Kab. Badung, Bali 80351</span>
            <a
              href={BDK_OFFICE_INFO.osmFullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0E7A3E] hover:underline whitespace-nowrap"
            >
              © OpenStreetMap
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
