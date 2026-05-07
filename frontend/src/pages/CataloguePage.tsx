import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { useProducts } from '../hooks/useProducts';
import { addToCart } from '../api/cart';
import SearchBar from '../components/SearchBar';

interface Props {
  onCartChange?: () => void;
}

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

function assignCategory(productId: number): string {
  return CATEGORY_IDS[productId % CATEGORY_IDS.length];
}

export default function CataloguePage({ onCartChange }: Props) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { products, loading, error } = useProducts(query);

  const handleAddToCart = async (productId: number) => {
    try {
      await addToCart({ product_id: productId, quantity: 1 });
      onCartChange?.();
    } catch {
      alert('Failed to add item to cart.');
    }
  };

  const filtered =
    activeCategory === null
      ? products
      : products.filter((p) => assignCategory(p.id) === activeCategory);

  const activeCategoryData = CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-gray-100">

      {/* ── LEFT SIDEBAR ── */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0 overflow-y-auto">
        <nav className="p-3 flex flex-col gap-1 flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 pt-2 pb-1">Main</p>

          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800 text-sm transition">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </Link>

          <Link to="/categories" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800 text-sm transition">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Categories
          </Link>

          {/* Catalogue — active */}
          <span className="flex items-center gap-3 px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-medium">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Catalogue
          </span>

          <Link to="/products" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800 text-sm transition">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Products
          </Link>

          <Link to="/chat" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800 text-sm transition">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Messages
          </Link>

          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 pt-4 pb-1">Filter by Category</p>

          <button
            onClick={() => setActiveCategory(null)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition text-left ${
              activeCategory === null
                ? 'bg-indigo-50 text-indigo-700 font-medium'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            <span className="text-base">🗂️</span>
            All Products
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition text-left ${
                activeCategory === cat.id
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
              }`}
            >
              <span className="text-base">{cat.icon}</span>
              {cat.name}
              <span className="ml-auto text-xs text-gray-400">{cat.itemCount}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* ── MAIN CONTENT (60 / 40 split) ── */}
      <main className="flex-1 flex min-h-0 overflow-hidden bg-gray-50">

        {/* ── LEFT 60% — product grid ── */}
        <div className="overflow-y-auto p-6" style={{ width: '60%' }}>
          <div className="mb-5">
            <h1 className="text-lg font-semibold text-gray-800">
              {activeCategoryData ? `${activeCategoryData.icon} ${activeCategoryData.name}` : 'Catalogue'}
            </h1>
            <p className="text-sm text-gray-500">
              {activeCategoryData
                ? activeCategoryData.description
                : 'Browse all products across every category'}
            </p>
          </div>

          {loading && <p className="my-6 text-gray-500 text-sm">Loading products…</p>}
          {error && <p className="my-6 text-red-500 text-sm">{error}</p>}
          {!loading && !error && filtered.length === 0 && (
            <p className="my-6 text-gray-400 text-sm">No products found.</p>
          )}

          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
            {filtered.map((product) => {
              const catId = assignCategory(product.id);
              const cat = CATEGORIES.find((c) => c.id === catId);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div
                    className="w-full aspect-square rounded-lg mb-3 flex items-center justify-center text-4xl"
                    style={{ backgroundColor: cat ? `${cat.color}15` : '#f3f4f6' }}
                  >
                    {cat?.icon ?? '📦'}
                  </div>

                  {cat && (
                    <span
                      className="self-start text-xs font-medium px-2 py-0.5 rounded-full mb-2"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      {cat.name}
                    </span>
                  )}

                  <h3 className="font-semibold text-gray-800 text-sm mb-1 truncate flex-1">{product.name}</h3>
                  <p className="text-indigo-600 font-bold text-base mb-3">${product.price.toFixed(2)}</p>

                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${product.stock === 0 ? 'text-red-500' : 'text-green-600'}`}>
                      {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                    </span>
                    <button
                      onClick={() => handleAddToCart(product.id)}
                      disabled={product.stock === 0}
                      className="text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── RIGHT 40% — search, filters & category info ── */}
        <div className="overflow-y-auto p-6 border-l border-gray-200 bg-white flex flex-col gap-6" style={{ width: '40%' }}>

          {/* Search */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Search</p>
            <SearchBar value={query} onChange={setQuery} />
          </div>

          {/* Category filters */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Filter by Category</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory(null)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                  activeCategory === null
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-3 py-1 rounded-full text-xs font-medium border transition"
                  style={
                    activeCategory === cat.id
                      ? { backgroundColor: cat.color, borderColor: cat.color, color: '#fff' }
                      : { backgroundColor: '#fff', borderColor: '#e5e7eb', color: '#4b5563' }
                  }
                >
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Active category info card */}
          {activeCategoryData ? (
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <div
                className="px-5 py-4 flex items-center gap-3"
                style={{ backgroundColor: `${activeCategoryData.color}15` }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ backgroundColor: `${activeCategoryData.color}25` }}
                >
                  {activeCategoryData.icon}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-800 text-sm">{activeCategoryData.name}</h2>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      activeCategoryData.status === 'Active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {activeCategoryData.status}
                  </span>
                </div>
              </div>
              <div className="px-5 py-4 bg-white">
                <p className="text-xs text-gray-500 leading-relaxed mb-4">{activeCategoryData.description}</p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 mb-0.5">Items</p>
                    <p className="text-sm font-bold text-gray-700">{activeCategoryData.itemCount}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 mb-0.5">Showing</p>
                    <p className="text-sm font-bold text-gray-700">{filtered.length}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeCategoryData.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
              <div className="px-5 py-4 bg-indigo-50 border-b border-gray-200">
                <h2 className="font-semibold text-gray-800 text-sm">Overview</h2>
                <p className="text-xs text-gray-500 mt-0.5">All categories at a glance</p>
              </div>
              <div className="divide-y divide-gray-100">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className="w-full flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition text-left"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: `${cat.color}20` }}
                    >
                      {cat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700">{cat.name}</p>
                      <p className="text-xs text-gray-400">{cat.itemCount} items</p>
                    </div>
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
