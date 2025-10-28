import React, { useState, useEffect, useContext } from 'react'
import SecurityContext from '../../../context/SecurityContext'
import RestaurantCreationForm from '../../owner/components/RestaurantCreationForm'
import OwnerDashboard from './OwnerDashboard' // Import the dashboard
import { checkOwnerRestaurant } from '../../../api/ownerApi'
import type { RestaurantDTO } from '../../../api/ownerApi' // Import the DTO

function OwnerOnboarding() {
    const { isAuthenticated, getToken, keycloakToken, loggedInUser, logout } = useContext(SecurityContext)

    // Use the proper RestaurantDTO type
    const [restaurant, setRestaurant] = useState<RestaurantDTO | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        checkRestaurantStatus()
    }, [])

    const checkRestaurantStatus = async () => {
        try {
            setLoading(true)
            setError(null)

            console.log('🔍 Checking restaurant status...')

            const token = getToken ? getToken() : keycloakToken

            console.log('🔑 Token available:', token ? 'Yes' : 'No')

            if (!token) {
                throw new Error('No authentication token available')
            }

            const restaurantData = await checkOwnerRestaurant(token)
            console.log('📊 API Response:', restaurantData)

            setRestaurant(restaurantData)
            setLoading(false)

        } catch (err: any) {
            console.error('❌ Error checking restaurant:', err)
            setError(err.message || 'Failed to check restaurant status')
            setLoading(false)
        }
    }

    // Callback function to update restaurant after changes
    const handleRestaurantUpdate = (updatedRestaurant: RestaurantDTO) => {
        setRestaurant(updatedRestaurant)
    }

    // Show loading spinner while checking
    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <p>Checking restaurant status...</p>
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

    // If user has restaurant, show the full dashboard
    if (restaurant) {
        return (
            <OwnerDashboard
                restaurant={restaurant}
                onRestaurantUpdate={handleRestaurantUpdate}
            />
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