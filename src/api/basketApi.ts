// src/services/basketApi.ts
import axios from 'axios';

export interface BasketItem {
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
}

export interface Basket {
    id: string;
    customerId?: string;
    restaurantId: string;
    items: BasketItem[];
}

export interface AddItemRequest {
    dishId: string;
    quantity: number;
}

export interface PlaceOrderRequest {
    basketId: string;
    customerName: string;
    customerEmail: string;
    phoneNumber: string;
    deliveryStreet: string;
    deliveryNumber: string;
    deliveryPostalCode: string;
    deliveryCity: string;
}

export interface Order {
    id: string;
    status: string;
    orderNumber: string;
    totalPrice: number;
    // Add other order fields you get from backend
}

export interface OrderItemResponse {
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
}
export interface OrderTrackingResponse {
    orderId: string;
    restaurantId: string;
    status: string;
    createdAt: string;
    totalPrice: number;
    items: OrderItemResponse[];
}
// Create a new basket
export const createBasket = async (restaurantId: string): Promise<Basket> => {
    try {
        console.log(' Creating basket for restaurant:', restaurantId);

        const response = await axios.post(`http://localhost:8080/api/baskets?restaurantId=${restaurantId}`);
        const basket = response.data;
        //we are getting the whole basket obj from backend.
        if (basket.id && typeof basket.id === 'object' && basket.id.id) {
            basket.id = basket.id.id;
        }
        console.log(' Basket created successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error creating basket:', error);
        throw new Error(error.response?.data?.message || 'Failed to create basket');
    }
};

// Add item to basket
export const addItemToBasket = async (basketId: string, request: AddItemRequest): Promise<Basket> => {
    try {
        console.log('Adding item to basket:', { basketId, request });

        const response = await axios.post(`http://localhost:8080/api/baskets/${basketId}/items`, request);

        console.log('Item added to basket successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error adding item to basket:', error);
        throw new Error(error.response?.data?.message || 'Failed to add item to basket');
    }
};

// Remove item from basket
export const removeItemFromBasket = async (basketId: string, dishId: string): Promise<Basket> => {
    try {
        console.log(' Removing item from basket:', { basketId, dishId });

        const response = await axios.delete(`http://localhost:8080/api/baskets/${basketId}/items/${dishId}`);

        console.log(' Item removed from basket successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error removing item from basket:', error);
        throw new Error(error.response?.data?.message || 'Failed to remove item from basket');
    }
};

// Check if basket can checkout
export const canCheckout = async (basketId: string): Promise<boolean> => {
    try {
        console.log(' Checking if basket can checkout:', basketId);

        const response = await axios.get(`http://localhost:8080/api/baskets/${basketId}/can-checkout`);

        console.log(' Basket checkout status:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error checking basket checkout status:', error);
        throw new Error(error.response?.data?.message || 'Failed to check basket checkout status');
    }
};


//Ordering process
export const placeOrder = async (request: {
    basketId: string;
    customerName: string;
    customerEmail: string;
    phoneNumber: string;
    deliveryStreet: string;
    deliveryNumber: string;
    deliveryPostalCode: string;
    deliveryCity: string;
}): Promise<any> => {
    try {
        console.log(' Placing order...', request);

        const response = await axios.post('http://localhost:8080/api/orders', request);

        console.log(' Order placed successfully:', response.data);

        // Extract ID properly from response
        const order = response.data;
        if (order.id && typeof order.id === 'object' && order.id.id) {
            order.id = order.id.id;
        }

        return order;
    } catch (error: any) {
        console.error(' Error placing order:', error);
        throw new Error(error.response?.data?.message || 'Failed to place order');
    }
};

export const getOrderTracking = async (orderId: string): Promise<OrderTrackingResponse> => {
    try {
        console.log('Fetching order tracking for:', orderId);

        const response = await axios.get(`http://localhost:8080/api/orders/${orderId}`);

        console.log('Order tracking fetched successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error('Error fetching order tracking:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch order tracking');
    }
};