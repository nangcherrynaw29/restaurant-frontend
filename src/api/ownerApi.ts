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

        console.log('✅ API call successful:', response.data);
        return response.data;
    } catch (error: any) {
        console.log('❌ API call failed - Status:', error.response?.status);
        console.log('❌ Error details:', error.response?.data);
        console.log('❌ Full error:', error);

        if (error.response?.status === 404) {
            return null;
        }

        // Throw more detailed error
        const errorMessage = error.response?.data || error.message || 'Unknown error';
        throw new Error(`Server error: ${errorMessage}`);
    }
};

export const createRestaurantAPI = async (data: RestaurantCreationRequest): Promise<RestaurantDTO> => {
    try {
        const response = await axios.post('/api/restaurants', data)
        return response.data
    } catch (error: any) {
        console.error('Error creating restaurant:', error)

        // Handle specific error cases
        if (error.response?.status === 400) {
            throw new Error('Invalid restaurant data. Please check your inputs.')
        } else if (error.response?.status === 409) {
            throw new Error('You already have a restaurant.')
        } else {
            throw new Error('Failed to create restaurant. Please try again.')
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