export function formatDistanceKm(km: number): string {
  return `${km % 1 === 0 ? km : km.toFixed(1)}km`;
}

export function formatClimbing(meters: number): string {
  return `${Math.round(meters)}m climb`;
}

export function formatClimbCompact(meters: number): string {
  return `${Math.round(meters)}m`;
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

function parseDateOnly(isoDate: string): Date {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatRideDate(isoDate: string, language: 'pt' | 'en' = 'en'): string {
  const date = parseDateOnly(isoDate);
  if (language === 'pt') {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'long',
  });
}

export function formatMonthHeader(isoDate: string, language: 'pt' | 'en' = 'en'): string {
  const date = parseDateOnly(isoDate);
  const locale = language === 'pt' ? 'pt-BR' : 'en-US';
  return date.toLocaleString(locale, {
    month: 'long',
    year: 'numeric',
  });
}

export function formatRideDateShort(isoDate: string): string {
  const date = parseDateOnly(isoDate);
  return date.toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
