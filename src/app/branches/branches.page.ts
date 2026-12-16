import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-branches',
  templateUrl: './branches.page.html',
  styleUrls: ['./branches.page.scss'],
  standalone: false,
})
export class BranchesPage implements OnInit {

  map: any;

  constructor() { }

  ngOnInit() {
  }

  ionViewDidEnter() {
    if (!this.map) {
      this.initializeMap();
    }
    this.map.invalidateSize();
  }

  initializeMap() {
    this.map = L.map('map').setView([-7.28, 112.75], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }
    ).addTo(this.map);

    const markerIcon = L.icon({
      iconUrl: 'assets/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [0, -41],
    });

    L.marker([-7.3200, 112.7680], { icon: markerIcon })
      .addTo(this.map)
      .bindPopup(
        '<b>Toko Makmur Jaya - Branch 1</b><br>' +
        'Address: Rungkit, Surabaya<br>' +
        'Opening Hours: 08:00 - 21:00'
      );

    L.marker([-7.2750, 112.7190], { icon: markerIcon })
      .addTo(this.map)
      .bindPopup(
        '<b>Toko Makmur Jaya - Branch 2</b><br>' +
        'Address: Dukuh Pakis, Surabaya<br>' +
        'Opening Hours: 08:00 - 21:00'
      );
  }

}
