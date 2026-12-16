import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from '../models';
import { OfflineDbService } from './offline-db-service';
import { CartService } from './cart-service';

// NOTE: only GET (+ IndexedDB cache) is implemented here. Yaya adds POST / PUT / DELETE.
@Service()
export class ProductService {
    private http = inject(HttpClient);
    private offlineDb = inject(OfflineDbService);
    private cartservice = inject(CartService);

    products: Product[] = [];
    fromCache: boolean = false;       // true when the list on screen came from IndexedDB
    synced = new Subject<void>();     // fired after an automatic sync, so pages can refresh

    constructor() {
        // auto sync: when the connection comes back, download the products again
        window.addEventListener('online', () => {
            this.load().then(() => this.synced.next()).catch(() => { });
        });
    }

    // server first; if the request fails, fall back to the IndexedDB cache
    async load(): Promise<Product[]> {
        try {
            const list = await firstValueFrom(this.http.get<Product[]>(environment.apiUrl + '/products.php'));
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
            await this.offlineDb.saveProducts(this.products);
        } catch (error) {
            const cached = await this.offlineDb.getProducts();
            if (cached.length === 0) {
                throw error;
            }
            this.products = cached;
            this.fromCache = true;
        }
        this.cartservice.syncWithProducts(this.products);
        return this.products;
    }
}
