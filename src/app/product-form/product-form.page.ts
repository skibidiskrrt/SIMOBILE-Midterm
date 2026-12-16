import { Component, OnInit } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../services/product-service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.page.html',
  styleUrls: ['./product-form.page.scss'],
  standalone: false,
})
export class ProductFormPage implements OnInit {

  productForm!: FormGroup;
  imagePreview: string = '';
  editId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private productservice: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {

    this.productForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
      purchasePrice: [0, [Validators.required, Validators.min(1)]],
      sellingPrice: [0, [Validators.required, Validators.min(1)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      image: ['']
    });

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.editId = Number(id);
      this.productservice.getProducts().subscribe({
        next: (data: any) => {

          const product = data.find(
            (item: any) => Number(item.id) === this.editId
          );

          if (product) {
            this.productForm.patchValue({
              name: product.name,
              category: product.category,
              purchasePrice: product.purchasePrice,
              sellingPrice: product.sellingPrice,
              stock: product.stock,
              image: product.image
            });
            this.imagePreview = product.image || '';
          }
        },
        error: (error: any) => {
          console.log('Failed to load product:', error);
        }
      });
    }
  }

  saveProduct() {

    if (this.productForm.invalid) {
      console.log('Form is invalid!');
      console.log(this.productForm.value);
      this.productForm.markAllAsTouched();
      return;
    }

    console.log('Form is valid!');

    const data = this.productForm.value;

    if (this.editId !== null) {

      this.productservice.updateProduct(
        this.editId,
        data.name,
        data.category,
        data.purchasePrice,
        data.sellingPrice,
        data.stock,
        data.image
      ).subscribe({
        next: (response: any) => {
          console.log('Update product:', response);
          this.router.navigate(['/tabs/products']);
        },
        error: (error: any) => {
          console.log('Failed to update product:', error);
        }
      });

    } else {

      this.productservice.addProduct(
        data.name,
        data.category,
        data.purchasePrice,
        data.sellingPrice,
        data.stock,
        data.image
      ).subscribe({
        next: (response: any) => {
          console.log('Add product:', response);
          this.router.navigate(['/tabs/products']);
        },
        error: (error: any) => {
          console.log('Failed to add product:', error);
        }
      });

    }
  }
  async captureImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      const base64Image = 'data:image/' + image.format + ';base64,' + image.base64String;
      console.log('Camera image size:', base64Image.length);

      this.imagePreview = base64Image;
      this.productForm.patchValue({
        image: base64Image
      });

    } catch (error) {
      console.log('Camera cancelled or permission denied:', error);
    }
  }

  async chooseFromGallery() {
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Photos,
      });

      const base64Image = 'data:image/' + image.format + ';base64,' + image.base64String;
      console.log('Gallery image size:', base64Image.length);

      this.imagePreview = base64Image;
      this.productForm.patchValue({
        image: base64Image
      });

    } catch (error) {
      console.log('Gallery cancelled or permission denied:', error);
    }
  }

}