import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TransactionService } from '../services/transaction-service';
import { Transaction } from '../models';

@Component({
  selector: 'app-transaction-detail',
  templateUrl: './transaction-detail.page.html',
  styleUrls: ['./transaction-detail.page.scss'],
  standalone: false,
})
export class TransactionDetailPage implements OnInit {

  transaction?: Transaction;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private transactionservice: TransactionService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadTransaction();
  }

  async loadTransaction() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    try {
      this.transaction = await this.transactionservice.getById(id);
    } catch {
      this.errorMessage = 'Failed to load the transaction. Please check your internet connection and try again.';
    }
    this.loading = false;
    this.cdr.detectChanges();
  }

}
