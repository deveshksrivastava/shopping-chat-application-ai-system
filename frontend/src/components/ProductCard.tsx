import { useState } from 'react';
import type { Product } from '../types';

interface Props {
  product: Product;
  onAddToCart: (productId: number, quantity: number) => void;
  onOpenProduct: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onOpenProduct }: Props) {
  const [qty, setQty] = useState(1);
  const isOutOfStock = product.stock === 0;

  return (
    <div
      className="flex cursor-pointer flex-col gap-2.5 rounded-xl border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
      onClick={() => onOpenProduct(product)}
    >
      <h3 className="text-base font-semibold text-gray-900">{product.name}</h3>
      <p className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</p>
      <p className={`text-sm ${isOutOfStock ? 'text-red-500' : 'text-gray-600'}`}>
        {isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}
      </p>
      <div className="mt-auto flex gap-2">
        <input
          type="number"
          className="w-16 rounded-md border border-gray-300 px-2 py-2 text-center text-sm focus:border-gray-500 focus:outline-none"
          min={1}
          max={product.stock}
          value={qty}
          disabled={isOutOfStock}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
        />
        <button
          className="flex-1 rounded-md bg-gray-900 px-3 py-2 text-sm text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          disabled={isOutOfStock}
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product.id, qty);
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
