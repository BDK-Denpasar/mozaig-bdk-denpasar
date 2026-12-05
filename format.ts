export function formatNumberId(value: number, decimals = 2): string {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatDateId(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const normalized = isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeId(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function quarterStatusLabel(status: 'belum_mulai' | 'berjalan' | 'selesai'): string {
  switch (status) {
    case 'selesai':
      return 'Selesai';
    case 'berjalan':
      return 'Berjalan';
    default:
      return 'Belum Mulai';
  }
}

export function indicatorStatusLabel(
  status: 'ya' | 'proses' | 'belum' | 'tidak_berlaku' | null
): string {
  switch (status) {
    case 'ya':
      return 'Ya';
    case 'proses':
      return 'Proses';
    case 'belum':
      return 'Belum';
    case 'tidak_berlaku':
      return 'Tidak Berlaku';
    default:
      return 'Belum Diisi';
  }
}

export function validationStatusLabel(
  status: 'menunggu' | 'tervalidasi' | 'revisi'
): string {
  switch (status) {
    case 'tervalidasi':
      return 'Tervalidasi';
    case 'revisi':
      return 'Perlu Revisi';
    default:
      return 'Menunggu Validasi';
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy copy
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.className = 'fixed -left-[9999px] top-0 opacity-0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
