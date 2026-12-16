import { Service } from '@angular/core';
import Dexie from 'dexie';
import { Product } from './models';

// IndexedDB through Dexie (as taught in Week 11): keeps the last downloaded product list for offline mode
@Service()
export class Dexieservice extends Dexie {
    productStore: Dexie.Table<Product, number>;

    constructor() {
        super('SimobileDatabase');
        this.version(1).stores({
            productStore: 'id, name',
        });
        this.productStore = this.table('productStore');
    }

    // replaces the cache with the newest product list
    async saveProducts(products: Product[]): Promise<void> {
        await this.productStore.clear();
        await this.productStore.bulkAdd(products);
    }

    async getProducts(): Promise<Product[]> {
        return this.productStore.toArray();
    }
}
