import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/axios';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

const getCartItems = (payload) => (Array.isArray(payload?.items) ? payload.items : []);

const calculateCartTotal = (items) =>
  items.reduce((total, item) => {
    const quantity = Number(item?.quantity) || 0;
    const price = Number(item?.productId?.price) || 0;
    return total + quantity * price;
  }, 0);

const getErrorMessage = (error, fallbackMessage) =>
  error?.userMessage || error?.response?.data?.message || fallbackMessage;

export function CartProvider({ children }) {
  const { user, token } = useAuth();

  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const syncCartState = useCallback((payload) => {
    const items = getCartItems(payload);
    setCart(items);
    setCartTotal(calculateCartTotal(items));
    return items;
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartTotal(0);
  }, []);

  const fetchCart = useCallback(
    async (options = {}) => {
      const { silent = false } = options;

      if (!token) {
        clearCart();
        return [];
      }

      if (!silent) {
        setIsCartLoading(true);
      }

      try {
        const { data } = await api.get('/cart');
        return syncCartState(data);
      } catch (error) {
        if (!silent) {
          toast.error(getErrorMessage(error, 'Failed to load cart'));
        }
        throw error;
      } finally {
        if (!silent) {
          setIsCartLoading(false);
        }
      }
    },
    [clearCart, syncCartState, token]
  );

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      const { data } = await api.post('/cart/add', { productId, quantity });
      syncCartState(data);
      toast.success('Item added to cart!');
      return data;
    },
    [syncCartState]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      const { data } = await api.put('/cart/update', { productId, quantity });
      syncCartState(data);
      return data;
    },
    [syncCartState]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      const { data } = await api.delete('/cart/remove', { data: { productId } });
      syncCartState(data);
      return data;
    },
    [syncCartState]
  );

  useEffect(() => {
    if (user && token) {
      fetchCart({ silent: true }).catch(() => {
        clearCart();
      });
      return;
    }

    clearCart();
  }, [clearCart, fetchCart, token, user]);

  const value = useMemo(
    () => ({
      cart,
      cartTotal,
      isCartLoading,
      fetchCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [addToCart, cart, cartTotal, clearCart, fetchCart, isCartLoading, removeFromCart, updateQuantity]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
}
