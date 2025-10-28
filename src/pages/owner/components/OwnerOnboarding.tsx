import React, { useState, useEffect, useContext } from 'react'
import SecurityContext from '../../../context/SecurityContext'
import RestaurantCreationForm from '../../owner/components/RestaurantCreationForm'
import OwnerDashboard from './OwnerDashboard'
import { checkOwnerRestaurant } from '../../../api/ownerApi'
import type { RestaurantDTO } from '../../../api/ownerApi'

function OwnerOnboarding() {
    const { getToken, keycloakToken } = useContext(SecurityContext)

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

            if (!token) {
                throw new Error('No authentication token available')
            }

            const restaurantData = await checkOwnerRestaurant(token)
            console.log('📊 API Response:', restaurantData)

            // If API returns null or empty, treat as no restaurant yet
            if (!restaurantData) {
                setRestaurant(null)
            } else {
                setRestaurant(restaurantData)
            }
        } catch (err: any) {
            console.error('❌ Error checking restaurant:', err)
            // setError(err.message || 'Failed to check restaurant status')
        } finally {
            setLoading(false)
        }
    }

    const handleRestaurantUpdate = (updatedRestaurant: RestaurantDTO) => {
        setRestaurant(updatedRestaurant)
    }

    // Loading state
    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <p>Checking restaurant status...</p>
                <div>⏳</div>
            </div>
        )
    }

    // Error state (still allow retry or form)
    if (error) {
        return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
                <p>Error: {error}</p>
                <button onClick={checkRestaurantStatus}>Try Again</button>
                <p>or create a new restaurant:</p>
                <RestaurantCreationForm onRestaurantCreated={checkRestaurantStatus} />
            </div>
        )
    }

    // Restaurant exists → show dashboard
    if (restaurant) {
        return (
            <OwnerDashboard
                restaurant={restaurant}
                onRestaurantUpdate={handleRestaurantUpdate}
            />
        )
    }

    // No restaurant found → show creation form
    return (
        <div>
            <RestaurantCreationForm onRestaurantCreated={checkRestaurantStatus} />
        </div>
    )
}

export default OwnerOnboarding
