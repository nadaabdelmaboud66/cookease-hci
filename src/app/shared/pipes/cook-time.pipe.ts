import { Pipe, PipeTransform } from '@angular/core';

/** Turns minutes into a friendly string: 25 -> "25 min", 85 -> "1h 25m", 120 -> "2h". */
@Pipe({ name: 'cookTime', standalone: true })
export class CookTimePipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    if (minutes === null || minutes === undefined || isNaN(minutes) || minutes <= 0) return '—';
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }
}
