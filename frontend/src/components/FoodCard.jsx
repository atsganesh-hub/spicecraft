import React from 'react';
import { Plus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from './Toast';

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

const FoodCard = ({ food }) => {
  const { addToCart, items, updateQuantity } = useCart();
  const { showToast } = useToast();

  const cartItem = items.find((i) => i._id === food._id);

  const handleAdd = () => {
    addToCart(food);
    showToast(`Added ${food.name} to cart`, 'success');
  };

  return (
    <article className="food-card">
      <div className="food-card-media">
        <img src={food.image || FALLBACK_FOOD_IMG} alt={food.name} loading="lazy" />
        <div className="food-card-badges">
          <span className="badge badge-neutral" style={{ background: 'rgba(255,255,255,0.92)' }}>
            {food.category}
          </span>
          <span className={`badge ${food.isAvailable ? 'badge-success' : 'badge-danger'}`}>
            {food.isAvailable ? 'Available' : 'Out of Stock'}
          </span>
        </div>
      </div>

      <div className="food-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className={food.isVeg ? 'veg-dot' : 'nonveg-dot'} title={food.isVeg ? 'Veg' : 'Non-Veg'} />
            <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1rem', fontWeight: 700 }}>
              {food.name}
            </h3>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.82rem', fontWeight: 600 }}>
            <Star size={14} fill="#F59E0B" color="#F59E0B" />
            {food.averageRating || 4.5}
          </span>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--brand-muted)', lineHeight: 1.45 }}>
          {food.description}
        </p>

        <div className="food-card-footer">
          <strong style={{ fontSize: '1.08rem', color: 'var(--brand-espresso)' }}>₹{food.price}</strong>

          {!food.isAvailable ? (
            <button className="btn btn-secondary btn-sm" disabled>
              Out of Stock
            </button>
          ) : cartItem ? (
            <div className="qty-stepper">
              <button onClick={() => updateQuantity(food._id, -1)} aria-label="Decrease quantity">
                -
              </button>
              <span>{cartItem.quantity}</span>
              <button onClick={() => updateQuantity(food._id, 1)} aria-label="Increase quantity">
                +
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={handleAdd}>
              <Plus size={15} /> Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
