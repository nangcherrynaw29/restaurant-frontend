import React, { useState, useEffect, useContext } from 'react'
import SecurityContext from '../../../context/SecurityContext'
import RestaurantCreationForm from '../../owner/components/RestaurantCreationForm'
import { checkOwnerRestaurant } from '../../../api/ownerApi'

// We'll create simple interfaces for the restaurant data
interface Restaurant {
    restaurantId: string
    name: string
    address: string
    // Add other fields you need from RestaurantDTO
}

// This will be our main component
function OwnerOnboarding() {
    // Get authentication info from context - ADD getToken and keycloakToken
    const { isAuthenticated, getToken, keycloakToken } = useContext(SecurityContext)

    // Component state - we need to track:
    const [restaurant, setRestaurant] = useState<Restaurant | null>(null) // restaurant data if exists
    const [loading, setLoading] = useState(true) // whether we're checking for restaurant
    const [error, setError] = useState<string | null>(null) // error messages

    // This useEffect runs when component loads
    useEffect(() => {
        checkRestaurantStatus()
    }, []) // empty array means run only once when component loads

    // Function to call backend and check if user has restaurant
    const checkRestaurantStatus = async () => {
        try {
            setLoading(true);
            setError(null);

            console.log('🔍 Checking restaurant status...');

            // Get token from SecurityContext - now these variables are available
            const token = getToken ? getToken() : keycloakToken;

            console.log('🔑 Token available:', token ? 'Yes' : 'No');

            if (!token) {
                throw new Error('No authentication token available');
            }

            // REAL API CALL with token
            const restaurantData = await checkOwnerRestaurant(token);
            console.log('📊 API Response:', restaurantData);

            setRestaurant(restaurantData);
            setLoading(false);

        } catch (err) {
            console.error('❌ Error checking restaurant:', err);
            setError('Failed to check restaurant status');
            setLoading(false);
        }
    }

    // Show loading spinner while checking
    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <p>Checking restaurant status...</p>
                {/* Simple spinner */}
                <div>⏳</div>
            </div>
        )
    }

    // Show error message if something went wrong
    if (error) {
        return (
            <div style={{ padding: '20px' }}>
                <p>Error: {error}</p>
                <button onClick={checkRestaurantStatus}>Try Again</button>
            </div>
        )
    }

    // If user has restaurant, show dashboard
    if (restaurant) {
        return (
            <div>
                <h1>Owner Dashboard</h1>
                <p>Welcome to your restaurant management!</p>
                {/* TODO: Add actual dashboard content */}
                <div>
                    <h2>Your Restaurant: {restaurant.name}</h2>
                    <p>Address: {restaurant.address}</p>
                </div>
            </div>
        )
    }

    // If no restaurant, show creation form
    return (
        <div>
            <RestaurantCreationForm onRestaurantCreated={checkRestaurantStatus}/>
        </div>
    )
}

export default OwnerOnboarding