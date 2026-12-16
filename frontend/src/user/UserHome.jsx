import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Sparkles, Tag } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import { useRestaurant } from '../context/RestaurantContext';
import { fetchPublicFoods, fetchPublicOffers } from '../services/userService';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80';

const UserHome = () => {
  const { settings } = useRestaurant();
  const [foods, setFoods] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchPublicFoods(), fetchPublicOffers()])
      .then(([foodRes, offerRes]) => {
        setFoods(foodRes.foods || []);
        setOffers(offerRes.offers || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading today&apos;s fresh kitchen menu...</p>
      </div>
    );
  }

  const famousDishes = foods.filter((f) => f.isFamous);
  const todaysSpecials = foods.filter((f) => f.isTodaysSpecial);
  const popularDishes = foods.filter((f) => f.isPopular);
  const vegDishes = foods.filter((f) => f.isVeg).slice(0, 4);
  const nonVegDishes = foods.filter((f) => !f.isVeg).slice(0, 4);

  return (
    <div>
      {/* Restaurant Hero Banner */}
      <section className="user-hero-banner">
        <img
          src={settings.bannerImage || DEFAULT_BANNER}
          alt={settings.restaurantName}
        />
        <div className="user-hero-overlay">
          <div>
            <span className="badge badge-warning" style={{ marginBottom: 10 }}>
              <Sparkles size={13} /> {settings.tagline}
            </span>
            <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', color: '#fff' }}>
              {settings.restaurantName}
            </h1>
            <p style={{ color: '#e7dfd6', maxWidth: 560, marginTop: 6, fontSize: '0.94rem' }}>
              Freshly prepared dishes for Dine-in & Takeaway. Pay conveniently at the restaurant counter.
            </p>
          </div>
          <Link to="/user/explore" className="btn btn-primary">
            View All Menu <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Special Offers and Discounts */}
      {offers.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag size={20} color="var(--brand-primary)" /> Special Offers & Discounts
            </h2>
          </div>
          <div className="offers-strip">
            {offers.map((offer) => (
              <div key={offer._id} className="offer-ticket">
                <div>
                  <strong style={{ fontSize: '1rem', display: 'block' }}>
                    {offer.title} ({offer.discountPercentage}% OFF)
                  </strong>
                  <p style={{ fontSize: '0.82rem', color: 'var(--brand-muted)', marginTop: 3 }}>
                    {offer.description || `Min. order ₹${offer.minOrderAmount}`}
                  </p>
                </div>
                <span className="offer-code-chip">{offer.code}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Today's Special Dishes */}
      {todaysSpecials.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Flame size={20} color="var(--brand-primary)" /> Today&apos;s Special Dishes
            </h2>
            <Link to="/user/explore" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="food-grid">
            {todaysSpecials.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* Famous Dishes */}
      {famousDishes.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem' }}>Famous Dishes</h2>
            <Link to="/user/explore" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="food-grid">
            {famousDishes.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Food Items */}
      {popularDishes.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem' }}>Popular Food Items</h2>
            <Link to="/user/explore" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="food-grid">
            {popularDishes.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* Separate Veg Section */}
      {vegDishes.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="veg-dot" /> Pure Veg Delicacies
            </h2>
            <Link to="/user/explore?veg=true" className="btn btn-secondary btn-sm">
              View All Veg
            </Link>
          </div>
          <div className="food-grid">
            {vegDishes.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        </section>
      )}

      {/* Separate Non-Veg Section */}
      {nonVegDishes.length > 0 && (
        <section>
          <div className="section-bar">
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="nonveg-dot" /> Chef&apos;s Non-Veg Selection
            </h2>
            <Link to="/user/explore?veg=false" className="btn btn-secondary btn-sm">
              View All Non-Veg
            </Link>
          </div>
          <div className="food-grid">
            {nonVegDishes.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default UserHome;
