import React, { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SecurityContext from '../../context/SecurityContext'
import { closeRestaurant, openRestaurant } from '../../api/ownerApi'
import type { RestaurantDTO } from '../../api/ownerApi'
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Chip,
    Divider,
    Grid,
    Paper,
    Alert,
    Snackbar
} from '@mui/material'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import { ListAlt } from '@mui/icons-material'

interface Restaurant {
    restaurantId?: string
    ownerId?: string
    name?: string
    address?: string
    email?: string
    phoneNumber?: string
    typeOfCuisine?: string
    pictureURL?: string
    defaultDuration?: number
    manuallyClosed?: boolean
}

interface Props {
    restaurant: Restaurant | null
    onRestaurantUpdate?: (updatedRestaurant: Restaurant) => void
}

function RestaurantInfo({ restaurant, onRestaurantUpdate }: Props) {
    const navigate = useNavigate()
    const { loggedInUser, logout, getToken, keycloakToken } = useContext(SecurityContext)
    const [loading, setLoading] = useState(false)
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })

    // Safe data access with fallbacks
    const isClosed = restaurant?.manuallyClosed ?? false
    const restaurantName = restaurant?.name || 'No name available'
    const address = restaurant?.address || 'No address available'
    const phone = restaurant?.phoneNumber || 'Not provided'
    const email = restaurant?.email || 'Not provided'
    const cuisine = restaurant?.typeOfCuisine || 'Not specified'
    const duration = restaurant?.defaultDuration || 'Not set'
    const restaurantId = restaurant?.restaurantId || ''

    const handleToggleStatus = async () => {
        try {
            setLoading(true)
            const token = getToken ? getToken() : keycloakToken

            if (!token) {
                throw new Error('No authentication token available')
            }

            if (!restaurantId) {
                throw new Error('Restaurant ID not available')
            }

            let updatedRestaurant: RestaurantDTO;

            if (isClosed) {
                updatedRestaurant = await openRestaurant(restaurantId, token);
            } else {
                updatedRestaurant = await closeRestaurant(restaurantId, token);
            }

            setSnackbar({
                open: true,
                message: `Restaurant ${isClosed ? 'opened' : 'closed'} successfully!`,
                severity: 'success'
            })

            if (onRestaurantUpdate) {
                onRestaurantUpdate(updatedRestaurant)
            }

        } catch (error: any) {
            console.error('Failed to toggle restaurant status:', error)
            setSnackbar({
                open: true,
                message: error.message || 'Failed to update restaurant status',
                severity: 'error'
            })
        } finally {
            setLoading(false)
        }
    }

    const handleManageDishes = () => {
        if (restaurant?.restaurantId) {
            navigate('/owner/dishes', {
                state: { restaurantId: restaurant.restaurantId }
            })
        }
    }

    const handleManageOrders = () => {
        if (restaurant?.restaurantId) {
            navigate('/owner/orders', {
                state: { restaurantId: restaurant.restaurantId }
            })
        }
    }

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false })
    }

    if (!restaurant) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="warning">
                    No restaurant data available. Please check if your restaurant is properly set up.
                </Alert>
            </Box>
        )
    }

    return (
        <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
            {/* Header with User Info, Manage Dishes Button, and Logout */}
            <Paper elevation={1} sx={{ p: 2, mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h5" gutterBottom>
                        Dashboard
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Welcome, {loggedInUser || 'User'}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Button
                        variant="contained"
                        startIcon={<RestaurantMenuIcon />}
                        onClick={handleManageDishes}
                        sx={{ minWidth: '160px' }}
                    >
                        Manage Dishes
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<ListAlt />}
                        onClick={handleManageOrders}
                        sx={{ minWidth: '160px' }}
                    >
                        Manage Orders
                    </Button>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={logout}
                    >
                        Logout
                    </Button>
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Restaurant Status Card */}
                <Grid item xs={12} md={4}>
                    <Card elevation={2}>
                        <CardContent sx={{ textAlign: 'center', p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Restaurant Status
                            </Typography>

                            <Chip
                                label={isClosed ? "CLOSED" : "OPEN"}
                                color={isClosed ? "error" : "success"}
                                sx={{ mb: 2, fontSize: '1rem', padding: '8px 16px' }}
                            />

                            <Button
                                variant={isClosed ? "contained" : "outlined"}
                                color={isClosed ? "success" : "error"}
                                fullWidth
                                onClick={handleToggleStatus}
                                disabled={loading || !restaurantId}
                                sx={{ mt: 1 }}
                            >
                                {loading ? 'Updating...' : (isClosed ? "Open Restaurant" : "Close Restaurant")}
                            </Button>

                            {!restaurantId && (
                                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                                    Restaurant ID missing
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Restaurant Details Card */}
                <Grid item xs={12} md={4}>
                    <Card elevation={2}>
                        <CardContent>
                            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {restaurantName}
                                <Chip
                                    label={cuisine}
                                    size="small"
                                    variant="outlined"
                                />
                            </Typography>

                            <Divider sx={{ my: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary">
                                        Address
                                    </Typography>
                                    <Typography variant="body1">
                                        {address}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary">
                                        Phone
                                    </Typography>
                                    <Typography variant="body1">
                                        {phone}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary">
                                        Email
                                    </Typography>
                                    <Typography variant="body1">
                                        {email}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary">
                                        Default Duration
                                    </Typography>
                                    <Typography variant="body1">
                                        {duration} {typeof duration === 'number' ? 'minutes' : ''}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                message={snackbar.message}
            />
        </Box>
    )
}

export default RestaurantInfo