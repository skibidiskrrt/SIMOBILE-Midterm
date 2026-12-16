import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, Customer, Transaction } from '../models';

@Service()
export class TransactionService {
    private http = inject(HttpClient);
    private url = environment.apiUrl + '/transactions.php';

    transactions: Transaction[] = [];

    // GET: all transactions (nested JSON), newest first
    async load(): Promise<Transaction[]> {
        this.transactions = await firstValueFrom(this.http.get<Transaction[]>(this.url));
        return this.transactions;
    }

    // GET: one transaction with its customer and items
    getById(id: number): Promise<Transaction> {
        return firstValueFrom(this.http.get<Transaction>(this.url, { params: { id: id } }));
    }

    // POST: the server stores the transaction + items and reduces the product stock
    add(cartItems: CartItem[], customer: Customer): Promise<Transaction> {
        const body = {
            customer: customer,
            items: cartItems.map(i => ({ productId: i.product.id, qty: i.qty }))
        };
        return firstValueFrom(this.http.post<Transaction>(this.url, body));
    }
}
