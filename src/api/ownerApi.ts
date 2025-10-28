import axios from 'axios'

export interface RestaurantDTO {
    restaurantId: string
    ownerId: string
    name: string
    address: string
    email: string
    phoneNumber: string
    typeOfCuisine: string
    pictureURL: string
    defaultDuration: number
    manuallyClosed: boolean
}

export interface OpeningHourRequest {
    dayOfWeek: string
    startTime: string
    endTime: string
}

export interface RestaurantCreationRequest {
    name: string
    address: string
    phoneNumber: string
    typeOfCuisine: string
    defaultDuration: number
    pictureURL: string
    manuallyClosed: boolean
    openingHours: OpeningHourRequest[]
}

export const checkOwnerRestaurant = async (token: string): Promise<RestaurantDTO | null> => {
    try {
        if (!token) {
            throw new Error('No authentication token available');
        }

        console.log('🔄 Making API call with token...');

        const response = await axios.get('http://localhost:8080/api/restaurants/owner/restaurant', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('✅ API call successful - Restaurant found:', response.data);
        return response.data;

    } catch (error: any) {
        console.log('❌ API call status:', error.response?.status);

        // SPECIFICALLY HANDLE 404 - This means "no restaurant found" (not an error)
        if (error.response?.status === 404) {
            console.log('✅ No restaurant found - this is expected for new users');
            return null; // This should trigger the creation form
        }

        // For any other error (500, network error, etc.)
        console.log('❌ Real error occurred:', error.response?.data || error.message);
        throw new Error(error.response?.data?.message || 'Failed to check restaurant status');
    }
};
export const createRestaurantAPI = async (data: RestaurantCreationRequest): Promise<RestaurantDTO> => {
    try {
        console.log('🔄 Creating restaurant...')
        console.log('🔍 Axios headers:', axios.defaults.headers.common) // Debug

        const response = await axios.post('http://localhost:8080/api/restaurants', data)

        console.log('✅ Restaurant created successfully:', response.data)
        return response.data
    } catch (error: any) {
        console.error('❌ Error creating restaurant:', error)
        console.error('❌ Error details:', error.response?.data)

        if (error.response?.status === 400) {
            throw new Error('Invalid restaurant data. Please check your inputs.')
        } else if (error.response?.status === 409) {
            throw new Error('You already have a restaurant.')
        } else if (error.response?.status === 401) {
            throw new Error('Authentication failed. Please log in again.')
        } else {
            throw new Error(error.response?.data?.message || 'Failed to create restaurant. Please try again.')
        }
    }
}

// Add these functions to your ownerApi.ts

export const closeRestaurant = async (restaurantId: string, token: string): Promise<RestaurantDTO> => {
    try {
        const response = await axios.patch(
            `http://localhost:8080/api/restaurants/${restaurantId}/close`,
            {}, // Empty body since we're just using the path variable
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        return response.data;
    } catch (error: any) {
        console.error('Error closing restaurant:', error);
        throw new Error(error.response?.data?.message || 'Failed to close restaurant');
    }
};

export const openRestaurant = async (restaurantId: string, token: string): Promise<RestaurantDTO> => {
    try {
        const response = await axios.patch(
            `http://localhost:8080/api/restaurants/${restaurantId}/open`,
            {}, // Empty body
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        return response.data;
    } catch (error: any) {
        console.error('Error opening restaurant:', error);
        throw new Error(error.response?.data?.message || 'Failed to open restaurant');
    }
};