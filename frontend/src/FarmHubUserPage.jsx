import React, { useMemo, useState } from "react";
import "./index.css";
const productsData = [
  {
    id: 1,
    name: "Fresh Tomatoes",
    category: "Vegetables",
    price: 40,
    unit: "1 kg",
    image:
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Organic Potatoes",
    category: "Vegetables",
    price: 35,
    unit: "1 kg",
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Fresh Apples",
    category: "Fruits",
    price: 120,
    unit: "1 kg",
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    name: "Mango Box",
    category: "Fruits",
    price: 180,
    unit: "5 pcs",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 5,
    name: "Farm Milk",
    category: "Dairy",
    price: 60,
    unit: "1 L",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 6,
    name: "Fresh Eggs",
    category: "Dairy",
    price: 90,
    unit: "12 pcs",
    image:
      "https://images.unsplash.com/photo-1518569656558-1f25e69d3a5b?auto=format&fit=crop&w=800&q=80",
  },
];

const categories = ["All", "Vegetables", "Fruits", "Dairy"];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

const FarmHubUserPage = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [justAdded, setJustAdded] = useState(null);

  const filteredProducts = useMemo(() => {
    return productsData.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });

    setJustAdded(product.id);
    window.clearTimeout(addToCart._t);
    addToCart._t = window.setTimeout(() => setJustAdded(null), 900);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Navbar */}
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4 sm:px-10">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-emerald-700">
            FarmHub
          </h1>
          <p className="text-sm text-stone-500">
            Fresh farm products delivered to your home
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
          Cart
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">
            {cartCount}
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-emerald-700 px-6 py-12 text-center text-white sm:px-10">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Shop Fresh, Local, and Organic
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-emerald-50">
          Buy vegetables, fruits, dairy, and other farm products directly from
          trusted growers.
        </p>
      </section>

      {/* Controls */}
      <section className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-4 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-stone-300 bg-white text-stone-600 hover:border-emerald-400 hover:text-emerald-700"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Product grid */}
      <section className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white py-16 text-center">
            <p className="text-base font-medium text-stone-700">
              No products found
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try a different search term or category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="h-44 w-full object-cover"
                />
                <div className="space-y-1 p-4">
                  <h3 className="font-semibold text-stone-900">
                    {product.name}
                  </h3>
                  <p className="text-sm text-stone-500">{product.category}</p>
                  <p className="text-xs text-stone-400">{product.unit}</p>

                  <div className="flex items-center justify-between pt-3">
                    <span className="text-lg font-bold text-emerald-700">
                      ₹{product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={() => addToCart(product)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors ${
                        justAdded === product.id
                          ? "bg-emerald-800"
                          : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {justAdded === product.id ? "Added ✓" : "Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default FarmHubUserPage;