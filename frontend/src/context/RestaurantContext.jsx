import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchPublicSettings } from '../services/userService';

const RestaurantContext = createContext(null);

export const RestaurantProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    restaurantName: 'SpiceCraft Kitchen',
    tagline: 'Authentic Heritage Flavors & Craft Dining',
    description: '',
    logo: '',
    bannerImage: '',
    address: '',
    phone: '',
    email: '',
    mapLink: '',
    openingTime: '11:00 AM',
    closingTime: '11:00 PM',
    isOpen: true,
    taxPercentage: 5,
  });

  const refreshSettings = useCallback(async () => {
    try {
      const data = await fetchPublicSettings();
      if (data.settings) setSettings(data.settings);
    } catch {
      // keep defaults if server not ready
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <RestaurantContext.Provider value={{ settings, setSettings, refreshSettings }}>
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => useContext(RestaurantContext);
