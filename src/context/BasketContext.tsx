// src/context/BasketContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { createBasket, addItemToBasket, removeItemFromBasket } from '../api/basketApi';

export interface BasketItem {
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
}

interface BasketContextType {
    items: BasketItem[];
    basketId: string | null;
    restaurantId: string | null;
    addItem: (dish: { dishId: string; name: string; price: number }, restaurantId: string) => Promise<void>;
    removeItem: (dishId: string) => Promise<void>;
    clearBasket: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

const BasketContext = createContext<BasketContextType | undefined>(undefined);

export const BasketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<BasketItem[]>([]);
    const [basketId, setBasketId] = useState<string | null>(null);
    const [restaurantId, setRestaurantId] = useState<string | null>(null);

    const addItem = async (dish: { dishId: string; name: string; price: number }, currentRestaurantId: string) => {
        try {
            let currentBasketId = basketId;
            let currentRestaurant = restaurantId;

            // Create new basket if needed or if restaurant changed
            if (!currentBasketId || currentRestaurant !== currentRestaurantId) {
                const newBasket = await createBasket(currentRestaurantId);
                currentBasketId = newBasket.id;
                currentRestaurant = currentRestaurantId;
                setBasketId(currentBasketId);
                setRestaurantId(currentRestaurant);
                setItems([]); // Clear items when switching restaurants
            }

            // Add item to backend basket
            await addItemToBasket(currentBasketId, {
                dishId: dish.dishId,
                quantity: 1
            });

            // Update frontend state
            setItems(prevItems => {
                const existingItem = prevItems.find(item => item.dishId === dish.dishId);

                if (existingItem) {
                    return prevItems.map(item =>
                        item.dishId === dish.dishId
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    );
                } else {
                    return [...prevItems, { ...dish, quantity: 1 }];
                }
            });

        } catch (error) {
            console.error('Error adding item to basket:', error);
            throw error;
        }
    };

    const removeItem = async (dishId: string) => {
        try {
            if (!basketId) return;

            // Remove item from backend basket
            await removeItemFromBasket(basketId, dishId);

            // Update frontend state
            setItems(prevItems => prevItems.filter(item => item.dishId !== dishId));
        } catch (error) {
            console.error('Error removing item from basket:', error);
            throw error;
        }
    };

    const clearBasket = () => {
        setItems([]);
        setBasketId(null);
        setRestaurantId(null);
    };

    const getTotalItems = () => {
        return items.reduce((total, item) => total + item.quantity, 0);
    };

    const getTotalPrice = () => {
        return items.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    return (
        <BasketContext.Provider value={{
            items,
            basketId,
            restaurantId,
            addItem,
            removeItem,
            clearBasket,
            getTotalItems,
            getTotalPrice
        }}>
            {children}
        </BasketContext.Provider>
    );
};

export const useBasket = () => {
    const context = useContext(BasketContext);
    if (context === undefined) {
        throw new Error('useBasket must be used within a BasketProvider');
    }
    return context;
};