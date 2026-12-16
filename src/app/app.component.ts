import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ThemeMode } from './theme-mode';
import { Router } from '@angular/router';

import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {

  showSplash: boolean = true;

  constructor(public thememodeservice: ThemeMode, private router: Router, private cdr: ChangeDetectorRef) {
    defineCustomElements(window);
  }

  ngOnInit() {
    setTimeout(() => {
      this.showSplash = false;

      if (!navigator.onLine) {
        this.router.navigate(['/offline']);
      }

      this.cdr.markForCheck();
    }, 1500);
  }

  logout() {
    this.router.navigate(['/tabs/profile']);
  }
}
