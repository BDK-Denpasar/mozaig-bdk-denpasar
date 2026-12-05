import { Globe, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BaliHeaderOverlay, KemenagLogo } from './BaliOrnament';
import { BDK_OFFICE_INFO } from './OfficeLocationCard';

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function ThreadsIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 12a7 7 0 1 0-3.2 5.9" />
      <path d="M15.6 12.2c0-2.5-1.4-4-3.6-4-1.7 0-3 1-3.3 2.4" />
      <path d="M15.6 11.9c.1 2.2-.9 3.9-3 3.9-1.6 0-2.8-1-2.8-2.3 0-1.4 1.3-2.3 3.2-2.3 1.2 0 2.2.3 3 .8 1.4.8 2.2 2 2.2 3.5" />
    </svg>
  );
}

export function OfficialFooter() {
  return (
    <footer className="relative mt-auto bg-gradient-to-r from-emerald-900 via-[#0A5A2E] to-teal-800 text-white border-t-2 border-[#D4AF37] overflow-hidden shadow-[0_-6px_24px_-10px_rgba(6,78,59,0.45)]">
      {/* Subtle Balinese ukiran geometric overlay */}
      <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
        <BaliHeaderOverlay />
      </div>
      {/* Soft gold hairline sheen */}
      <div
        className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F4E3A1]/70 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
          {/* Left: Official Kemenag Logo + SISTEM MOZAIG Identity */}
          <div className="lg:col-span-5 flex items-center gap-3.5 justify-center lg:justify-start text-center sm:text-left">
            <KemenagLogo className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#F4E3A1] uppercase">
                Kementerian Agama Republik Indonesia
              </p>
              <p className="text-base sm:text-lg font-extrabold font-display text-white tracking-tight leading-tight mt-0.5">
                SISTEM MOZAIG
              </p>
              <p className="text-[11.5px] text-emerald-100/90 leading-snug mt-0.5">
                Monitoring &amp; Evaluasi Zona Integritas Menuju WBK / WBBM
              </p>
            </div>
          </div>

          {/* Center: BDK Denpasar Official Address & Phone */}
          <div className="lg:col-span-4 space-y-1.5 text-center lg:text-left text-xs text-emerald-50/90 lg:border-l lg:border-[#D4AF37]/25 lg:pl-5">
            <p className="font-bold text-[#F4E3A1] tracking-wide text-[11.5px] uppercase">
              {BDK_OFFICE_INFO.name}
            </p>
            <p className="flex items-start justify-center lg:justify-start gap-1.5 leading-relaxed text-[11.5px] text-emerald-100/90">
              <MapPin className="w-3.5 h-3.5 text-[#F4E3A1] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BDK_OFFICE_INFO.mainAddress}</span>
            </p>
            <p className="flex items-center justify-center lg:justify-start gap-1.5 text-[11.5px] text-emerald-100/85">
              <Phone className="w-3.5 h-3.5 text-[#F4E3A1] shrink-0" aria-hidden="true" />
              <span>{BDK_OFFICE_INFO.phone}</span>
            </p>
          </div>

          {/* Right: Social Media & Official Channel Icons */}
          <div className="lg:col-span-3 flex flex-col items-center lg:items-end gap-2">
            <p className="text-[10.5px] font-semibold tracking-wider text-[#F4E3A1]/90 uppercase">
              Kanal Resmi &amp; Media Sosial
            </p>
            <nav
              aria-label="Kanal resmi dan media sosial BDK Denpasar"
              className="flex flex-wrap items-center justify-center lg:justify-end gap-2"
            >
              <a
                href={BDK_OFFICE_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Website resmi bdkdenpasar.kemenag.go.id"
                title={BDK_OFFICE_INFO.websiteLabel}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 hover:border-[#F4E3A1] text-[#F4E3A1] hover:text-white transition-all duration-150 hover:-translate-y-0.5"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="https://www.instagram.com/bdkdenpasar/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @bdkdenpasar"
                title="Instagram @bdkdenpasar"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 hover:border-[#F4E3A1] text-[#F4E3A1] hover:text-white transition-all duration-150 hover:-translate-y-0.5"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="https://www.tiktok.com/@bdkdenpasar11"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok @bdkdenpasar11"
                title="TikTok @bdkdenpasar11"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 hover:border-[#F4E3A1] text-[#F4E3A1] hover:text-white transition-all duration-150 hover:-translate-y-0.5"
              >
                <TikTokIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.threads.net/tag/bdkdenpasar"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Threads #bdkdenpasar"
                title="Threads #bdkdenpasar"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 hover:border-[#F4E3A1] text-[#F4E3A1] hover:text-white transition-all duration-150 hover:-translate-y-0.5"
              >
                <ThreadsIcon className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${BDK_OFFICE_INFO.email}`}
                aria-label={`Email ${BDK_OFFICE_INFO.email}`}
                title={BDK_OFFICE_INFO.email}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 hover:border-[#F4E3A1] text-[#F4E3A1] hover:text-white transition-all duration-150 hover:-translate-y-0.5"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            </nav>
            <p className="text-[10.5px] text-emerald-100/75 text-center lg:text-right">
              @bdkdenpasar · @bdkdenpasar11 · #bdkdenpasar
            </p>
          </div>
        </div>

        {/* Bottom Copyright & BerAKHLAK Bar */}
        <div className="mt-5 pt-3.5 border-t border-[#D4AF37]/25 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-emerald-100/80 text-center sm:text-left">
          <p>
            <span className="font-semibold text-[#F4E3A1]">BerAKHLAK</span> — Berorientasi
            Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif
          </p>
          <p className="text-emerald-100/90 whitespace-nowrap">
            © 2026{' '}
            <span className="font-semibold text-white">BDK Denpasar</span> · Kementerian Agama RI
          </p>
        </div>
      </div>
    </footer>
  );
}
