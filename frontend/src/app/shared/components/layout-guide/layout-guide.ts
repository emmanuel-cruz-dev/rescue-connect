import { Component, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-layout-guide',
  imports: [],
  templateUrl: './layout-guide.html',
})
export class LayoutGuide {
  protected readonly visible = signal(false);
  protected readonly columns = Array.from({ length: 12 }, (_, i) => i);

  @HostListener('window:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'g') {
      event.preventDefault();
      this.visible.update((v) => !v);
    }
  }
}
