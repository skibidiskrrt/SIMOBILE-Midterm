import { Component, OnInit, ChangeDetectorRef  } from '@angular/core';
import { ProductService } from '../services/product-service';

@Component({
  selector: 'app-product',
  templateUrl: './product.page.html',
  styleUrls: ['./product.page.scss'],
  standalone: false,
})
export class ProductPage implements OnInit {

  products: any[] = [];
  filteredProducts: any[] = [];
  searchText: string = '';
/*UAS*/
  loading: boolean = false;
  errorMessage: string = '';

  constructor(private productservice: ProductService,  private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.loadProducts();
  }

 loadProducts() {
  this.loading = true;
  this.errorMessage = '';

  this.productservice.getProducts().subscribe({
    next: (data) => {
  console.log('Data dari API:', data);

  this.products = data;
  this.filteredProducts = data;

  console.log('Jumlah products:', this.products.length);
  console.log('Jumlah filteredProducts:', this.filteredProducts.length);

  this.loading = false;
  this.cdr.detectChanges();
},
  });
}
  
   deleteProduct(id: number) { 
     this.productservice.deleteProduct(id).subscribe({
    next: (data) => {
      console.log('Data dari API:', data);
      if (data.result === 'success') {
        this.loadProducts();
      } else {
        this.errorMessage = data.message;
      }
    },
    error: (error) => {
      console.log(error);
      this.errorMessage = 'Failed to delete product';
    }
  }); 
    /*this.productservice.products =
      this.productservice.products.filter(product => product.id !== id);

    this.filteredProducts = this.productservice.products;*/
  }

  searchProducts() {
    this.filteredProducts = this.products.filter(product =>
      product.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

}
