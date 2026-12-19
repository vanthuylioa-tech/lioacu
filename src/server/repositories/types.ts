import type { Coupon, Order, Product, QuoteRequest } from "@/lib/types";

export interface CatalogRepository {
  listProducts(): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
}

export interface OrderRepository {
  create(order: Order): Promise<void>;
}

export interface QuoteRepository {
  create(quote: QuoteRequest): Promise<void>;
}

export interface CouponRepository {
  findByCode(code: string): Promise<Coupon | null>;
}

export interface Repositories {
  catalog: CatalogRepository;
  orders: OrderRepository;
  quotes: QuoteRepository;
  coupons: CouponRepository;
}
