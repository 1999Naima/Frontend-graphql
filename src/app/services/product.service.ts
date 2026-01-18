import { Injectable, inject } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apollo = inject(Apollo);

  getHello(): Observable<string> {
    return this.apollo.query({
      query: gql`
        query {
          hello
        }
      `
    }).pipe(
      map((result: any) => result.data.hello)
    );
  }

  getProducts(): Observable<any[]> {
    return this.apollo.query({
      query: gql`
        query {
          products {
            id
            name
            price
            imageUrl
          }
        }
      `
    }).pipe(
      map((result: any) => result.data.products)
    );
  }

  addProduct(name: string, price: number): Observable<any> {
    return this.apollo.mutate({
      mutation: gql`
        mutation AddProduct($name: String!, $price: Float!) {
          addProduct(name: $name, price: $price,imageUrl:$imageUrl) {
            id
            name
            price
            imageUrl
          }
        }
      `,
      variables: { name, price }
    }).pipe(
      map((result: any) => result.data.addProduct)
    );
  }
}