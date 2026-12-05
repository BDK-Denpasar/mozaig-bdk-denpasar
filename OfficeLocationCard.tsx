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
  stacked?: boolean;
}

export function OfficeLocationCard({ compact = false, stacked = false }: OfficeLocationCardProps) {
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
      className="mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl overflow-hidden flex-1 flex flex-col"
    >
      <div
        className={`flex-1 grid grid-cols-1 ${
          stacked ? 'gap-4 p-4 sm:p-5' : 'lg:grid-cols-12 gap-5 items-stretch p-5 sm:p-6'
        }`}
      >
        {/* Official Address & Contact Details */}
        <div
          className={`${
            stacked ? '' : 'lg:col-span-5'
          } flex flex-col justify-between gap-3.5`}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <KemenagLogo className={compact || stacked ? 'w-10 h-10' : 'w-11 h-11'} />
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#85660C] uppercase">
                  Alamat &amp; Peta Lokasi
                </p>
                <h2
                  className={`${
                    compact || stacked ? 'text-base' : 'text-lg sm:text-xl'
                  } font-extrabold font-display text-[#0A3A24] tracking-tight leading-snug`}
                >
                  {BDK_OFFICE_INFO.name}
                </h2>
              </div>
            </div>

            <div className="rounded-xl bg-[#F2F7F4] border border-[#DCE7E0] p-3 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#0E7A3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 min-w-0">
                  <p className="font-bold text-[#0A5A2E]">Kantor Utama / Kawasan Beringkit</p>
                  <p className="text-[#3E4C44] leading-relaxed">{BDK_OFFICE_INFO.mainAddress}</p>
                  <p className="text-[11px] text-[#5A5A5A] leading-relaxed">
                    <span className="font-semibold text-[#1A1A1A]">Kampus II:</span>{' '}
                    {BDK_OFFICE_INFO.campus2Note}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-[#D8E5DD] text-[11.5px]">
                <div className="flex items-center gap-1.5 text-[#3E4C44] min-w-0">
                  <Phone className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
                  <span className="truncate">{BDK_OFFICE_INFO.phone}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#3E4C44] min-w-0">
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
                <div className="flex items-center gap-1.5 text-[#3E4C44] sm:col-span-2 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${BDK_OFFICE_INFO.email}`}
                    className="text-[#0E7A3E] hover:underline truncate"
                  >
                    {BDK_OFFICE_INFO.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={BDK_OFFICE_INFO.placeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0E7A3E] to-[#0A5A2E] hover:from-[#0A5A2E] hover:to-emerald-950 text-white text-xs font-semibold shadow-xs transition-all duration-150 whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F4E3A1]" aria-hidden="true" />
              <span>Info Lokasi</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={BDK_OFFICE_INFO.osmFullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#0E7A3E]/70 text-[#0A5A2E] hover:bg-[#ECF5EF] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Peta Penuh</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF4F0] hover:bg-[#E1ECE5] border border-[#C6D6CC] text-[#1A1A1A] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1E9E4A]" aria-hidden="true" />
                  <span className="text-[#0A5A2E] font-semibold">Tersalin</span>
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

        {/* Interactive OpenStreetMap Embed */}
        <div className={`${stacked ? 'flex-1' : 'lg:col-span-7'} flex flex-col gap-1.5 min-h-0`}>
          <div
            className={`w-full flex-1 ${
              stacked
                ? 'min-h-[210px] sm:min-h-[240px]'
                : compact
                  ? 'h-[210px] sm:h-[230px]'
                  : 'h-[235px] sm:h-[260px]'
            } rounded-xl overflow-hidden border border-[#C6D6CC] bg-[#E8F0EB] shadow-inner`}
          >
            <iframe
              title="Peta Lokasi Balai Diklat Keagamaan Denpasar - Mengwitani, Badung, Bali"
              src={BDK_OFFICE_INFO.osmEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="text-[11px] text-[#5A5A5A] flex items-center justify-between gap-2 px-0.5">
            <span>Mengwitani · Kec. Mengwi, Kab. Badung, Bali 80351</span>
            <a
              href={BDK_OFFICE_INFO.osmFullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0E7A3E] hover:underline font-medium whitespace-nowrap"
            >
              © OpenStreetMap
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
