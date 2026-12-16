import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AnimationController, ToastController } from '@ionic/angular/lazy';
import { Product } from '../models';
import { ProductService } from '../services/product-service';
import { CartService } from '../services/cart-service';

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  standalone: false,
})
export class ProductPage implements OnInit {

  products: Product[] = [];
  filteredProducts: Product[] = [];
  loading: boolean = false;
  errorMessage: string = '';
  offlineMode: boolean = false;
  searchText: string = '';
  selectedCategory: string = '';
  categories: string[] = ['Food', 'Drink', 'Snack', 'Grocery', 'Personal Care'];

  constructor(
    private productservice: ProductService,
    private cdr: ChangeDetectorRef,
    public cartservice: CartService,
    private router: Router,
    private animationCtrl: AnimationController,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
    // automatic sync: refresh the list when the connection comes back
    this.productservice.synced.subscribe(() => this.showProducts());
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  async loadProducts() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    try {
      await this.productservice.load();
      this.showProducts();
    } catch {
      this.errorMessage = 'Failed to load products. Please check your internet connection and try again.';
    }

    this.loading = false;
    this.cdr.detectChanges();
  }

  showProducts() {
    this.products = this.productservice.products;
    this.offlineMode = this.productservice.fromCache;

    this.categories = Array.from(
      new Set(this.products.map(product => product.category))
    );

    this.searchProducts();
    this.cdr.detectChanges();
  }

  deleteProduct(id: number) {
    this.productservice.deleteProduct(id).subscribe({
      next: (response: any) => {
        if (response.result === 'success') {
          this.loadProducts();
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error: any) => {
        console.log(error);
        this.errorMessage = 'Failed to delete product';
      }
    });
  }

  searchProducts() {
    this.filteredProducts = [];

    for (const product of this.products) {
      const nameMatches = product.name
        .toLowerCase()
        .includes(this.searchText.toLowerCase());

      const categoryMatches =
        this.selectedCategory === '' ||
        product.category === this.selectedCategory;

      if (nameMatches && categoryMatches) {
        this.filteredProducts.push(product);
      }
    }
  }

  editProduct(id: number) {
    this.router.navigate(['/product-form', id]);
  }

  viewDetail(id: number) {
    this.router.navigate(['/product-detail', id]);
  }

  async addToCart(product: Product) {
    if (this.cartservice.add(product)) {

      const cartButton = document.querySelector('#cartButton') as HTMLElement;

      if (cartButton) {
        this.animationCtrl
          .create()
          .addElement(cartButton)
          .duration(600)
          .keyframes([
            { offset: 0, transform: 'scale(1)' },
            { offset: 0.5, transform: 'scale(1.8)' },
            { offset: 1, transform: 'scale(1)' },
          ])
          .play();
      }

      this.showToast(product.name + ' added to cart', true);

    } else {
      this.showToast('No more stock for ' + product.name, false);
    }
  }

  async showToast(message: string, withCartButton: boolean) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 1500,
      position: 'bottom',
      buttons: withCartButton
        ? [{
          text: 'View Cart',
          handler: () => {
            this.router.navigate(['/cart']);
          }
        }]
        : []
    });

    await toast.present();
  }
}