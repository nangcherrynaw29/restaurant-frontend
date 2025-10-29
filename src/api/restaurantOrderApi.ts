import axios from 'axios';

export interface OrderItem {
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
}

export interface Customer {
    name: string;
    email: string;
    phoneNumber: string;
}

export interface Order {
    id: string;
    status: string;
    createdAt: string;
    totalPrice: number;
    customer: Customer;
    deliveryAddress: string;
    restaurantId: string;
    items: OrderItem[];
}

export interface RejectOrderRequest {
    reason?: string;
}

// Get all orders for the specified restaurant
export const getRestaurantOrders = async (restaurantId: string): Promise<Order[]> => {
    try {
        console.log('🔄 Fetching restaurant orders for:', restaurantId);

        if (!restaurantId) {
            throw new Error('Restaurant ID is required');
        }

        const response = await axios.get(`http://localhost:8080/api/restaurants/orders?restaurantId=${restaurantId}`);

        console.log(' Restaurant orders fetched successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error fetching restaurant orders:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch restaurant orders');
    }
};

// Accept an order
export const acceptOrder = async (orderId: string): Promise<Order> => {
    try {
        console.log(' Accepting order:', orderId);
        const response = await axios.post(`http://localhost:8080/api/restaurants/orders/${orderId}/accept`);
        console.log(' Order accepted successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error accepting order:', error);
        throw new Error(error.response?.data?.message || 'Failed to accept order');
    }
};

// Reject an order
export const rejectOrder = async (orderId: string, request: RejectOrderRequest = {}): Promise<Order> => {
    try {
        console.log(' Rejecting order:', orderId);
        const response = await axios.post(`http://localhost:8080/api/restaurants/orders/${orderId}/reject`, request);
        console.log(' Order rejected successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error rejecting order:', error);
        throw new Error(error.response?.data?.message || 'Failed to reject order');
    }
};

// Mark order as preparing
export const markOrderPreparing = async (orderId: string): Promise<Order> => {
    try {
        console.log(' Marking order as preparing:', orderId);
        const response = await axios.post(`http://localhost:8080/api/restaurants/orders/${orderId}/preparing`);
        console.log(' Order marked as preparing:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error marking order as preparing:', error);
        throw new Error(error.response?.data?.message || 'Failed to mark order as preparing');
    }
};

// Mark order as ready
export const markOrderReady = async (orderId: string): Promise<Order> => {
    try {
        console.log(' Marking order as ready:', orderId);
        const response = await axios.post(`http://localhost:8080/api/restaurants/orders/${orderId}/ready`);
        console.log(' Order marked as ready:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error marking order as ready:', error);
        throw new Error(error.response?.data?.message || 'Failed to mark order as ready');
    }
};