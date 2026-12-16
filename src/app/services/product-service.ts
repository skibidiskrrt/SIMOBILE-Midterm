import { inject, Service } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, Subject, Observable } from 'rxjs';
import { Product } from '../models';
import { Dexieservice } from '../dexieservice';
import { CartService } from './cart-service';

@Service()
export class ProductService {

  private http = inject(HttpClient);
  private dexie = inject(Dexieservice);
  private cartservice = inject(CartService);

  apiUrl = 'https://ubaya.fun/hybrid/160923014/simobile-api/';

  products: Product[] = [];
  fromCache: boolean = false;
  synced = new Subject<void>();

  constructor() {
    // Auto sync when the internet connection comes back
    window.addEventListener('online', () => {
      this.load()
        .then(() => this.synced.next())
        .catch(() => { });
    });
  }

  // Load products from server or IndexedDB cache
  async load(): Promise<Product[]> {
    try {
      const list = await firstValueFrom(this.getProducts());

      this.products = list.map(p => ({
        id: Number(p.id),
        name: p.name,
        category: p.category,
        purchasePrice: Number(p.purchasePrice),
        sellingPrice: Number(p.sellingPrice),
        stock: Number(p.stock),
        image: p.image ?? ''
      }));

      this.fromCache = false;
      await this.dexie.saveProducts(this.products);

    } catch (error) {
      const cached = await this.dexie.getProducts();

      if (cached.length === 0) {
        throw error;
      }

      this.products = cached;
      this.fromCache = true;
    }

    this.cartservice.syncWithProducts(this.products);

    return this.products;
  }

  // Read products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(
      this.apiUrl + 'products.php'
    );
  }

  // Add product
  addProduct(
    name: string,
    category: string,
    purchasePrice: number,
    sellingPrice: number,
    stock: number,
    image: string
  ): Observable<any> {

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('name', name);
    body.set('category', category);
    body.set('purchasePrice', purchasePrice.toString());
    body.set('sellingPrice', sellingPrice.toString());
    body.set('stock', stock.toString());
    body.set('image', image);

    return this.http.post(
      this.apiUrl + 'add_product.php',
      body.toString(),
      { headers }
    );
  }

  // Update product
  updateProduct(
    id: number,
    name: string,
    category: string,
    purchasePrice: number,
    sellingPrice: number,
    stock: number,
    image: string
  ): Observable<any> {

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('id', id.toString());
    body.set('name', name);
    body.set('category', category);
    body.set('purchasePrice', purchasePrice.toString());
    body.set('sellingPrice', sellingPrice.toString());
    body.set('stock', stock.toString());
    body.set('image', image);

    return this.http.post(
      this.apiUrl + 'update_product.php',
      body.toString(),
      { headers }
    );
  }

  // Delete product
  deleteProduct(id: number): Observable<any> {

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('id', id.toString());

    return this.http.post(
      this.apiUrl + 'delete_product.php',
      body.toString(),
      { headers }
    );
  }
}