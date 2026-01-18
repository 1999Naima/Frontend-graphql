import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Apollo, gql } from 'apollo-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'GraphQL Angular Client';
  helloMessage = '';
  products: any[] = [];
  newProduct = { name: '', price: 0, imageUrl: '' }; // <-- UNE SEULE DÉCLARATION AVEC imageUrl
  loading = true;
  errorMessage = '';
  imageMode: 'url' | 'upload' = 'url';  // Nouveau: pour choisir mode image
  imagePreview: string | null = null;   // Nouveau: prévisualisation
  selectedFile: File | null = null;     // Nouveau: fichier sélectionné

  constructor(private apollo: Apollo) {}

  ngOnInit() {
    this.testConnection();
  }

  testConnection() {
    this.apollo.query({
      query: gql`
        query {
          hello
        }
      `
    }).subscribe({
      next: (result: any) => {
        this.helloMessage = result.data.hello;
        console.log('✅ Hello message:', this.helloMessage);
        this.loadProducts();
      },
      error: (error) => {
        console.error('❌ Error with hello query:', error);
        this.errorMessage = 'Cannot connect to GraphQL server';
        this.loading = false;
      }
    });
  }

  loadProducts() {
    this.loading = true;
    this.apollo.query({
      query: gql`
        query {
          getAllProducts {
            id
            name
            price
            imageUrl
          }
        }
      `
    }).subscribe({
      next: (result: any) => {
        console.log('✅ Products data received:', result.data);
        this.products = [...(result.data.getAllProducts || [])];
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading products:', error);
        this.errorMessage = error.message;
        this.products = [];
        this.loading = false;
      }
    });
  }

  // Méthode pour basculer entre URL et Upload
  setImageMode(mode: 'url' | 'upload') {
    this.imageMode = mode;
    this.newProduct.imageUrl = '';
    this.imagePreview = null;
    this.selectedFile = null;
  }

  // Gestion de la sélection de fichier
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      
      // Aperçu immédiat
      const reader = new FileReader();
      reader.onload = () => {
        this.newProduct.imageUrl = reader.result as string;
        this.imagePreview = this.newProduct.imageUrl;
      };
      reader.readAsDataURL(file);
    }
  }

  // Ajouter un produit
  addProduct() {
    if (!this.newProduct.name || this.newProduct.price <= 0) {
      return;
    }

    // Si mode upload et fichier sélectionné, convertir en Base64
    if (this.imageMode === 'upload' && this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        this.newProduct.imageUrl = reader.result as string;
        this.saveProduct();
      };
      reader.readAsDataURL(this.selectedFile);
    } else {
      this.saveProduct();
    }
  }

  // Sauvegarder le produit (appel GraphQL)
  saveProduct() {
    this.apollo.mutate({
      mutation: gql`
        mutation CreateProduct($name: String!, $price: Float!, $imageUrl: String) {
          createProduct(name: $name, price: $price, imageUrl: $imageUrl) {
            id
            name
            price
            imageUrl
          }
        }
      `,
      variables: {
        name: this.newProduct.name,
        price: this.newProduct.price,
        imageUrl: this.newProduct.imageUrl || null
      }
    }).subscribe({
      next: (result: any) => {
        const newProduct = result.data.createProduct;
        this.products = [...this.products, newProduct];
        this.resetForm();
      },
      error: (error) => {
        console.error('❌ Error adding product:', error);
        alert('Erreur: ' + error.message);
      }
    });
  }

  // Réinitialiser le formulaire
  resetForm() {
    this.newProduct = { name: '', price: 0, imageUrl: '' };
    this.imagePreview = null;
    this.selectedFile = null;
  }

  // Supprimer un produit
  removeProduct(id: string) {
    this.products = this.products.filter(product => product.id !== id);
  }
}