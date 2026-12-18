import { Directive, HostListener, Input } from '@angular/core';

/** Attribute directive: if an <img> fails to load, swap in a placeholder. Usage: <img [src]="x" appImgFallback> */
@Directive({ selector: 'img[appImgFallback]', standalone: true })
export class ImgFallbackDirective {
  @Input() appImgFallback = '';
  private static readonly PLACEHOLDER =
    'data:image/svg+xml;utf8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#252724"/>' +
      '<text x="50%" y="50%" fill="#a3a8a1" font-family="sans-serif" font-size="28" text-anchor="middle">No image available</text></svg>');
  private failed = false;

  @HostListener('error', ['$event.target'])
  onError(target: EventTarget | null): void {
    const img = target as HTMLImageElement | null;
    if (!img) return;
    if (this.failed) return; // avoid an infinite error loop
    this.failed = true;
    img.src = this.appImgFallback || ImgFallbackDirective.PLACEHOLDER;
  }
}
