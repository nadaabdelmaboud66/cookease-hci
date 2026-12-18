import { Directive, HostBinding, Input } from '@angular/core';

/** Attribute directive: colours an element by cooking time (<=15 green, <=30 amber, else red). */
@Directive({ selector: '[appCookTimeBadge]', standalone: true })
export class CookTimeBadgeDirective {
  @Input('appCookTimeBadge') minutes = 0;

  @HostBinding('style.color') get color(): string {
    if (this.minutes <= 15) return '#6db35b';
    if (this.minutes <= 30) return '#e0b44a';
    return '#e05a5a';
  }
  @HostBinding('style.font-weight') weight = '600';
  @HostBinding('attr.title') get tip(): string {
    return this.minutes <= 15 ? 'Quick recipe' : this.minutes <= 30 ? 'Moderate time' : 'Takes a while';
  }
}
