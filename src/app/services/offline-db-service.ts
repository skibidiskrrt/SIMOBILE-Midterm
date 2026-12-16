import { Service } from '@angular/core';
import { Product } from '../models';

// IndexedDB wrapper: keeps the last product list so it can be shown offline
@Service()
export class OfflineDbService {
    private readonly DB_NAME = 'simobile-db';
    private readonly STORE = 'products';

    private open(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.DB_NAME, 1);
            request.onupgradeneeded = () => {
                request.result.createObjectStore(this.STORE, { keyPath: 'id' });
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // replaces the whole cache with the newest product list
    async saveProducts(products: Product[]): Promise<void> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(this.STORE, 'readwrite');
            const store = tx.objectStore(this.STORE);
            store.clear();
            for (const product of products) {
                store.put(product);
            }
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onerror = () => { db.close(); reject(tx.error); };
        });
    }

    async getProducts(): Promise<Product[]> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const request = db.transaction(this.STORE, 'readonly').objectStore(this.STORE).getAll();
            request.onsuccess = () => { db.close(); resolve(request.result as Product[]); };
            request.onerror = () => { db.close(); reject(request.error); };
        });
    }
}
