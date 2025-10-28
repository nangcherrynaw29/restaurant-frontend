// src/services/customerApi.ts
import axios from 'axios';

export interface RestaurantDTO {
    restaurantId: string;
    ownerId: string;
    name: string;
    address: string;
    email: string;
    phoneNumber: string;
    typeOfCuisine: string;
    pictureURL: string;
    defaultDuration: number;
    manuallyClosed: boolean;
}

export interface LiveMenuItem {
    dishId: string;
    restaurantId: string;
    name: string;
    description: string;
    price: number;
    available: boolean;
}

export const getAllRestaurants = async (): Promise<RestaurantDTO[]> => {
    try {
        console.log('Fetching all restaurants...');

        const response = await axios.get('http://localhost:8080/api/customer/restaurants');

        console.log(' Restaurants fetched successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error fetching restaurants:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch restaurants');
    }
};

export const getRestaurantsByCuisine = async (cuisine: string): Promise<RestaurantDTO[]> => {
    try {
        console.log(`Fetching restaurants by cuisine: ${cuisine}`);

        const response = await axios.get(`http://localhost:8080/api/customer/restaurants/cuisine/${encodeURIComponent(cuisine)}`);

        console.log(` ${cuisine} restaurants fetched successfully:`, response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error fetching restaurants by cuisine:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch restaurants by cuisine');
    }
};

export const getRestaurantLiveMenu = async (restaurantId: string): Promise<LiveMenuItem[]> => {
    try {
        console.log(` Fetching live menu for restaurant: ${restaurantId}`);

        const response = await axios.get(`http://localhost:8080/api/restaurants/${restaurantId}/live-menu`);

        console.log(' Live menu fetched successfully:', response.data);
        return response.data;
    } catch (error: any) {
        console.error(' Error fetching live menu:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch restaurant menu');
    }
};