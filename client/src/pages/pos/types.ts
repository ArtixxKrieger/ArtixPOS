import { type Product } from "@shared/schema";

export type ProductCardProps = {
  product: Product;
  onClick: (p: Product) => void;
  addToCartLabel: string;
  currency: string;
};
