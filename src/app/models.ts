// Shared data contract (agreed by the whole team, see docs/API.md)

export interface Product {
    id: number;
    name: string;
    category: string;
    purchasePrice: number;
    sellingPrice: number;
    stock: number;
    image: string;
}

export interface CartItem {
    product: Product;
    qty: number;
}

export interface Customer {
    name: string;
    phone: string;
}

export interface TransactionItem {
    productId: number;
    name: string;
    price: number;
    qty: number;
    subtotal: number;
}

// Nested JSON: one transaction contains its customer and an array of items
export interface Transaction {
    id: number;
    date: string;
    total: number;
    customer: Customer;
    items: TransactionItem[];
}
