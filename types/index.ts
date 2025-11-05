
export interface AuthUser {
  uid: string;
  email: string;
  role: 'admin' | 'kasir';
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'g' | 'ml' | 'pcs';
  purchasePrice: number;
  stock: number;
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  image: string;
  recipe: RecipeItem[];
}

export interface CartItem extends Product {
  quantity: number;
}

export type PaymentMethod = 'Cash' | 'Transfer' | 'QRIS';

export interface Transaction {
  id: string;
  cashierId: string;
  cashierName: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  hpp: number;
  profit: number;
  paymentMethod: PaymentMethod;
  paymentProofUrl?: string;
  timestamp: number;
}

export interface OperationalCost {
  id: string;
  description: string;
  amount: number;
  timestamp: number;
}

export interface UserAccount {
    uid: string;
    name: string;
    email: string;
    role: 'admin' | 'kasir';
}
