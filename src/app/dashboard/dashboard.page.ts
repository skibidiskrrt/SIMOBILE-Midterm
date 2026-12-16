import { ChangeDetectorRef, Component } from '@angular/core';
import { DashboardService } from '../dashboard';
import { ProductService } from '../services/product-service';
import { TransactionService } from '../services/transaction-service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage {

  totalProducts: number = 0;
  totalTransactions: number = 0;
  bestSeller: string = '-';
  totalQuantity: number = 0;
  errorMessage: string = '';

  constructor(
    private cdr: ChangeDetectorRef,
    private dashboardservice: DashboardService,
    private productservice: ProductService,
    private transactionservice: TransactionService
  ) { }

  ionViewWillEnter() {
    this.updateDashboard();
  }

  async updateDashboard() {
    this.errorMessage = '';
    try {
      await this.productservice.load();
      await this.transactionservice.load();
    } catch {
      this.errorMessage = 'Some data could not be loaded. Please check your internet connection.';
    }

    this.totalProducts = this.productservice.products.length;
    this.totalTransactions = this.transactionservice.transactions.length;
    this.totalQuantity = 0;
    const sales: Record<string, number> = Object.create(null);

    for (const transaction of this.transactionservice.transactions) {
      for (const item of transaction.items) {

        const quantity = Number(item.qty);
        this.totalQuantity += quantity;
        if (!sales[item.name]) {
          sales[item.name] = 0;
        }

        sales[item.name] += quantity;
      }
    }

    let bestProduct = '-';
    let bestQty = 0;

    for (const name in sales) {
      if (sales[name] > bestQty) {
        bestQty = sales[name];
        bestProduct = name;
      }
    }

    this.bestSeller = bestProduct;

    this.dashboardservice.totalProducts = this.totalProducts;
    this.dashboardservice.totalTransactions = this.totalTransactions;
    this.dashboardservice.bestSeller = this.bestSeller;
    this.dashboardservice.totalQuantity = this.totalQuantity;
    this.cdr.detectChanges();
  }

}
