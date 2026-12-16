import { inject, Service } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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

    // POST (form-urlencoded, like the class web services): the server stores the transaction + items
    // and reduces the product stock. Replies { result: 'success', transaction } or { result: 'error', message }
    async add(cartItems: CartItem[], customer: Customer): Promise<Transaction> {
        const body = new URLSearchParams();
        body.set('customer_name', customer.name);
        body.set('customer_phone', customer.phone);
        body.set('items', JSON.stringify(cartItems.map(i => ({ productId: i.product.id, qty: i.qty }))));

        const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
        const response: any = await firstValueFrom(this.http.post(this.url, body.toString(), { headers }));
        if (response.result !== 'success') {
            throw new Error(response.message);
        }
        return response.transaction;
    }
}
