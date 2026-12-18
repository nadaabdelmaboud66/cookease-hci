import { Pipe, PipeTransform } from '@angular/core';

/** "just now", "5 minutes ago", "3 days ago"... Falls back to a date after 30 days. */
@Pipe({ name: 'timeAgo', standalone: true })
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 45) return 'just now';
    const units: [number, string][] = [[60, 'minute'], [3600, 'hour'], [86400, 'day']];
    if (seconds < 86400 * 30) {
      for (let i = units.length - 1; i >= 0; i--) {
        const [size, label] = units[i];
        if (seconds >= size) {
          const n = Math.floor(seconds / size);
          return `${n} ${label}${n > 1 ? 's' : ''} ago`;
        }
      }
      return '1 minute ago';
    }
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
