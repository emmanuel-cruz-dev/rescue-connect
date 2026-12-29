import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';

import { LayoutGuide, ScrollToTop } from './shared';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast, ScrollToTop, LayoutGuide],
  templateUrl: './app.html',
})
export class App {}
