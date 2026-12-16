import { Service } from '@angular/core';
import { CartItem, Product } from '../models';

@Service()
export class CartService {
    private readonly KEY = 'simobile_cart';

    // each item: { product, qty } - restored from Local Storage so the cart survives closing the app
    items: CartItem[] = this.restore();

    constructor() {

    }

    private restore(): CartItem[] {
        try {
            const saved = localStorage.getItem(this.KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    private save() {
        try {
            localStorage.setItem(this.KEY, JSON.stringify(this.items));
        } catch { }
    }

    // refreshes the stored products with the newest data (price / stock) and drops the ones that are gone
    syncWithProducts(products: Product[]) {
        const updated: CartItem[] = [];
        for (const item of this.items) {
            const product = products.find(p => p.id === item.product.id);
            if (product && product.stock > 0) {
                updated.push({ product: product, qty: Math.min(item.qty, product.stock) });
            }
        }
        this.items = updated;
        this.save();
    }

    // returns false if the product cannot be added (out of stock / all stock already in cart)
    add(product: Product): boolean {
        const item = this.items.find(i => i.product.id === product.id);

        if (item) {
            if (item.qty >= product.stock) {
                return false;
            }
            item.qty++;
        } else {
            if (product.stock <= 0) {
                return false;
            }
            this.items.push({ product: product, qty: 1 });
        }
        this.save();
        return true;
    }

    increase(item: CartItem) {
        if (item.qty < item.product.stock) {
            item.qty++;
            this.save();
        }
    }

    decrease(item: CartItem) {
        if (item.qty > 1) {
            item.qty--;
            this.save();
        } else {
            this.remove(item);
        }
    }

    remove(item: CartItem) {
        this.items = this.items.filter(i => i !== item);
        this.save();
    }

    // total quantity of all items (used by the cart badge)
    getCount(): number {
        let count = 0;
        for (const item of this.items) {
            count += item.qty;
        }
        return count;
    }

    getTotal(): number {
        let total = 0;
        for (const item of this.items) {
            total += item.product.sellingPrice * item.qty;
        }
        return total;
    }

    clear() {
        this.items = [];
        this.save();
    }
}
