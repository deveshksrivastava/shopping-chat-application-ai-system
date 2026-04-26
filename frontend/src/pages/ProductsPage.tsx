import { useState } from 'react';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';
import { addToCart } from '../api/cart';
import type { Product } from '../types';

interface Props {
  onCartChange: () => void;
}

export default function ProductsPage({ onCartChange }: Props) {
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const { products, loading, error } = useProducts(query);

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setIsProductModalOpen(false);
  };

  const handleAddToCart = async (productId: number, quantity: number) => {
    try {
      await addToCart({ product_id: productId, quantity });
      onCartChange();
    } catch {
      alert('Failed to add item to cart.');
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <h1 className="mb-5 text-3xl font-bold text-gray-900">Products</h1>
      <SearchBar value={query} onChange={setQuery} />
      {loading && <p className="my-4 text-gray-500">Loading...</p>}
      {error && <p className="my-4 text-red-500">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p className="my-4 text-gray-500">No products found.</p>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAddToCart={handleAddToCart} onOpenProduct={openProductModal} />
        ))}
      </div>

      <div
        className={`fixed inset-0 z-50 bg-black/35 transition-opacity duration-200 ${
          isProductModalOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={closeProductModal}
        aria-hidden={!isProductModalOpen}
      />

      <section
        className={`fixed inset-x-0 bottom-0 z-60 rounded-t-3xl bg-white px-5 pb-6 pt-4 shadow-[0_-10px_28px_rgba(0,0,0,0.2)] transition-transform duration-300 ${
          isProductModalOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Product details"
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300" />
        {selectedProduct && (
          <>
            <h2 className="text-xl font-bold text-gray-900">{selectedProduct.name}</h2>
            <p className="mb-2 mt-1 text-lg font-bold text-gray-900">${selectedProduct.price.toFixed(2)}</p>
            <p className={`text-sm ${selectedProduct.stock === 0 ? 'text-red-500' : 'text-gray-600'}`}>
              {selectedProduct.stock === 0
                ? 'Out of stock'
                : `${selectedProduct.stock} in stock`}
            </p>
            <button
              className="mt-4 w-full rounded-md bg-gray-900 px-3 py-2 text-sm text-white transition hover:bg-gray-700"
              onClick={closeProductModal}
            >
              Close
            </button>
          </>
        )}
      </section>
    </main>
  );
}
