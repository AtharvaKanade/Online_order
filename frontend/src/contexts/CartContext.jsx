import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Cart Context
const CartContext = createContext();

// Cart Actions
const CART_ACTIONS = {
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  SET_CART: 'SET_CART'
};

// Cart Reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_TO_CART: {
      const { restaurantId, restaurantName, item } = action.payload;

      // Use a stable, restaurant-scoped item id to avoid collisions across restaurants
      const makeSlug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const stableId = item._id || item.id || `${makeSlug(restaurantId)}__${makeSlug(item.name)}-${makeSlug(item.price)}`;

      // Check if item already exists in cart
      const existingItemIndex = state.items.findIndex(cartItem => cartItem.id === stableId);

      let updatedItems;
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        updatedItems = state.items.map((cartItem, index) => {
          if (index === existingItemIndex) {
            const newQuantity = cartItem.quantity + item.quantity;
            return {
              ...cartItem,
              quantity: newQuantity,
              totalPrice: cartItem.price * newQuantity
            };
          }
          return cartItem;
        });
      } else {
        // Add new item
        updatedItems = [
          ...state.items,
          {
            ...item,
            id: stableId,
            restaurantId,
            restaurantName,
            totalPrice: item.price * item.quantity
          }
        ];
      }

      // Calculate totals
      const total = updatedItems.reduce((sum, cartItem) => sum + cartItem.totalPrice, 0);
      const itemCount = updatedItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0);

      return {
        ...state,
        // Keep legacy fields but do not restrict cart to single restaurant
        restaurantId: state.restaurantId || restaurantId || null,
        restaurantName: state.restaurantName || restaurantName || null,
        items: updatedItems,
        total,
        itemCount
      };
    }

    case CART_ACTIONS.REMOVE_FROM_CART: {
      const itemId = action.payload;
      const updatedItems = state.items.filter(item => item.id !== itemId);

      if (updatedItems.length === 0) {
        return {
          restaurantId: null,
          restaurantName: null,
          items: [],
          total: 0,
          itemCount: 0
        };
      }

      const total = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
      const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        total,
        itemCount
      };
    }

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { itemId, quantity } = action.payload;

      if (quantity <= 0) {
        // Remove item if quantity is 0 or negative
        const updatedItems = state.items.filter(item => item.id !== itemId);

        if (updatedItems.length === 0) {
          return {
            restaurantId: null,
            restaurantName: null,
            items: [],
            total: 0,
            itemCount: 0
          };
        }

        const total = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
        const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

        return {
          ...state,
          items: updatedItems,
          total,
          itemCount
        };
      }

      // Update item quantity
      const updatedItems = state.items.map(item => {
        if (item.id === itemId) {
          const newTotalPrice = item.price * quantity;
          return {
            ...item,
            quantity,
            totalPrice: newTotalPrice
          };
        }
        return item;
      });

      const total = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
      const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        total,
        itemCount
      };
    }

    case CART_ACTIONS.CLEAR_CART:
      return {
        restaurantId: null,
        restaurantName: null,
        items: [],
        total: 0,
        itemCount: 0
      };

    case CART_ACTIONS.SET_CART:
      return action.payload;

    default:
      return state;
  }
};

// Initial State
const initialState = {
  restaurantId: null,
  restaurantName: null,
  items: [],
  total: 0,
  itemCount: 0
};

// Cart Provider Component
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        dispatch({ type: CART_ACTIONS.SET_CART, payload: cartData });
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  // Add item to cart
  const addToCart = (payload) => {
    dispatch({ type: CART_ACTIONS.ADD_TO_CART, payload });
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    dispatch({ type: CART_ACTIONS.REMOVE_FROM_CART, payload: itemId });
  };

  // Update item quantity
  const updateQuantity = (itemId, quantity) => {
    dispatch({ type: CART_ACTIONS.UPDATE_QUANTITY, payload: { itemId, quantity } });
  };

  // Clear entire cart
  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  // Get items for a specific restaurant
  const getRestaurantItems = (restaurantId) => {
    return state.items.filter(item => item.restaurantId === restaurantId);
  };

  // Get total for a specific restaurant
  const getRestaurantTotal = (restaurantId) => {
    return getRestaurantItems(restaurantId).reduce((sum, item) => sum + item.totalPrice, 0);
  };

  // Check if cart has items from a specific restaurant
  const hasRestaurantItems = (restaurantId) => {
    return state.items.some(item => item.restaurantId === restaurantId);
  };

  // Get unique restaurants in cart
  const getUniqueRestaurants = () => {
    const restaurantMap = new Map();

    state.items.forEach(item => {
      if (!restaurantMap.has(item.restaurantId)) {
        restaurantMap.set(item.restaurantId, {
          id: item.restaurantId,
          name: item.restaurantName,
          items: []
        });
      }
      restaurantMap.get(item.restaurantId).items.push(item);
    });

    return Array.from(restaurantMap.values());
  };

  const value = {
    // State
    ...state,
    cartItems: state.items,
    restaurants: getUniqueRestaurants(),

    // Actions
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,

    // Helpers
    getRestaurantItems,
    getRestaurantTotal,
    hasRestaurantItems,
    getUniqueRestaurants
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use cart context
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
};

export default CartContext;
