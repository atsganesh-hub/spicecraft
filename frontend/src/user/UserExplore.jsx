import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import { fetchPublicFoods } from '../services/userService';

const CATEGORIES = ['All', 'Biryani', 'Starters', 'Meals', 'Chinese', 'Desserts', 'Drinks'];

const UserExplore = () => {
  const [searchParams] = useSearchParams();
  const initialVeg = searchParams.get('veg') || 'all';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [vegFilter, setVegFilter] = useState(initialVeg); // 'all' | 'true' | 'false'
  const [sort, setSort] = useState('');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'All') params.category = category;
        if (vegFilter === 'true' || vegFilter === 'false') params.veg = vegFilter;
        if (sort) params.sort = sort;

        const data = await fetchPublicFoods(params);
        setFoods(data.foods || []);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(load, 180);
    return () => clearTimeout(timer);
  }, [search, category, vegFilter, sort]);

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h1 style={{ fontSize: '1.8rem' }}>Explore Our Menu</h1>
        <p style={{ color: 'var(--brand-muted)', fontSize: '0.92rem' }}>
          Filter by Veg / Non-Veg, category, or price and add freshly cooked dishes to your cart.
        </p>
      </div>

      <div className="explore-toolbar">
        <div className="explore-search-row">
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              className="form-input"
              placeholder="Search dishes, biryani, paneer, noodles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-input"
            style={{ width: 'auto', minWidth: 180 }}
            value={vegFilter}
            onChange={(e) => setVegFilter(e.target.value)}
            aria-label="Diet filter"
          >
            <option value="all">All (Veg & Non-Veg)</option>
            <option value="true">Veg Only</option>
            <option value="false">Non-Veg Only</option>
          </select>

          <select
            className="form-input"
            style={{ width: 'auto', minWidth: 185 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort by price"
          >
            <option value="">Sort: Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        <div className="chip-row">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-screen">
          <div className="spinner" />
          <p>Searching menu...</p>
        </div>
      ) : foods.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>No dishes match your filters</h3>
          <p style={{ color: 'var(--brand-muted)', marginTop: 6 }}>
            Try clearing your search or choosing a different category.
          </p>
        </div>
      ) : (
        <div className="food-grid">
          {foods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserExplore;
