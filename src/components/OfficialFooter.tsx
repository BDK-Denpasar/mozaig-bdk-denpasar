import { Globe, Instagram, Mail } from 'lucide-react';
import { BaliPolengHairline } from './BaliOrnament';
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
    <footer className="bg-white border-t border-[#D8E1DB] mt-auto">
      <BaliPolengHairline className="w-full h-1.5 block" />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="text-center lg:text-left space-y-1 min-w-0">
          <p className="text-xs font-semibold text-[#0A5A2E] leading-relaxed">
            {BDK_OFFICE_INFO.name}
          </p>
          <p className="text-[11px] text-[#5A5A5A] leading-relaxed">
            <span className="font-semibold text-[#0A5A2E]">BerAKHLAK</span> - Berorientasi
            Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif
          </p>
        </div>

        {/* Official Website, Email & Social Media Icons (no Kemenag logo in footer) */}
        <nav
          aria-label="Kanal resmi dan media sosial BDK Denpasar"
          className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0"
        >
          <a
            href={BDK_OFFICE_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website resmi bdkdenpasar.kemenag.go.id"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8E1DB] bg-[#F3F6F4] hover:bg-[#E6F3EB] hover:border-[#0E7A3E] text-xs font-medium text-[#0A5A2E] transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
            <span>bdkdenpasar.kemenag.go.id</span>
          </a>

          <a
            href="https://www.instagram.com/bdkdenpasar/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @bdkdenpasar"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8E1DB] bg-[#F3F6F4] hover:bg-[#E6F3EB] hover:border-[#0E7A3E] text-xs font-medium text-[#1A1A1A] hover:text-[#0A5A2E] transition-colors"
          >
            <Instagram className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" aria-hidden="true" />
            <span>@bdkdenpasar</span>
          </a>

          <a
            href="https://www.tiktok.com/@bdkdenpasar11"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok @bdkdenpasar11"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8E1DB] bg-[#F3F6F4] hover:bg-[#E6F3EB] hover:border-[#0E7A3E] text-xs font-medium text-[#1A1A1A] hover:text-[#0A5A2E] transition-colors"
          >
            <TikTokIcon className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" />
            <span>@bdkdenpasar11</span>
          </a>

          <a
            href="https://www.threads.net/tag/bdkdenpasar"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Threads #bdkdenpasar"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8E1DB] bg-[#F3F6F4] hover:bg-[#E6F3EB] hover:border-[#0E7A3E] text-xs font-medium text-[#1A1A1A] hover:text-[#0A5A2E] transition-colors"
          >
            <ThreadsIcon className="w-3.5 h-3.5 text-[#0E7A3E] shrink-0" />
            <span>#bdkdenpasar</span>
          </a>

          <a
            href={`mailto:${BDK_OFFICE_INFO.email}`}
            aria-label={`Email ${BDK_OFFICE_INFO.email}`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D8E1DB] bg-[#F3F6F4] hover:bg-[#E6F3EB] hover:border-[#0E7A3E] text-[#0E7A3E] transition-colors"
            title={BDK_OFFICE_INFO.email}
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
