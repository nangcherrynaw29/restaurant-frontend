// src/pages/customer/RestaurantLiveMenuPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    Container,
    Grid,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Alert,
    Stack,
    Paper,
} from '@mui/material';
import { ArrowBack, Restaurant, Euro } from '@mui/icons-material';
import {
    getAllRestaurants,
    getRestaurantLiveMenu,
    type RestaurantDTO,
    type LiveMenuItem
} from '../../api/customerApi';

export interface RestaurantInfo {
    restaurantId: string;
    name: string;
    address: string;
    typeOfCuisine: string;
    pictureURL: string;
    manuallyClosed: boolean;
}

const RestaurantLiveMenuPage: React.FC = () => {
    const { restaurantId } = useParams<{ restaurantId: string }>();
    const navigate = useNavigate();
    const [menuItems, setMenuItems] = useState<LiveMenuItem[]>([]);
    const [restaurant, setRestaurant] = useState<RestaurantInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (restaurantId) {
            fetchRestaurantData();
        }
    }, [restaurantId]);

    const fetchRestaurantData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch both menu and restaurant info in parallel
            await Promise.all([
                fetchRestaurantMenu(),
                fetchRestaurantInfo()
            ]);
        } catch (err) {
            console.error('Error fetching restaurant data:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchRestaurantMenu = async () => {
        try {
            if (!restaurantId) return;

            const data = await getRestaurantLiveMenu(restaurantId);
            setMenuItems(data);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const fetchRestaurantInfo = async () => {
        try {
            if (!restaurantId) return;

            const restaurants = await getAllRestaurants();
            const currentRestaurant = restaurants.find(r => r.restaurantId === restaurantId);

            if (currentRestaurant) {
                setRestaurant({
                    restaurantId: currentRestaurant.restaurantId,
                    name: currentRestaurant.name,
                    address: currentRestaurant.address,
                    typeOfCuisine: currentRestaurant.typeOfCuisine,
                    pictureURL: currentRestaurant.pictureURL,
                    manuallyClosed: currentRestaurant.manuallyClosed,
                });
            }
        } catch (err) {
            console.error('Error fetching restaurant info:', err);
            // We can still show the menu even if restaurant info fails
        }
    };

    if (loading) {
        return (
            <Container>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/restaurants')}
                    sx={{ mb: 2 }}
                >
                    Back to Restaurants
                </Button>

                {restaurant && (
                    <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(45deg, #f5f5f5 30%, #e8e8e8 90%)' }}>
                        <Grid container spacing={3} alignItems="center">
                            <Grid item xs={12} md={8}>
                                <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    {restaurant.name}
                                </Typography>

                                <Stack spacing={1}>
                                    <Chip
                                        label={restaurant.typeOfCuisine}
                                        color="primary"
                                        variant="outlined"
                                    />

                                    <Typography variant="body1" color="text.secondary">
                                        {restaurant.address}
                                    </Typography>

                                    <Chip
                                        label={restaurant.manuallyClosed ? 'Temporarily Closed' : 'Open Now'}
                                        color={restaurant.manuallyClosed ? 'error' : 'success'}
                                        size="small"
                                    />
                                </Stack>
                            </Grid>
                        </Grid>
                    </Paper>
                )}
            </Box>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Menu Content */}
            {restaurant?.manuallyClosed ? (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    This restaurant is temporarily closed. The menu is displayed for information only.
                </Alert>
            ) : null}

            {menuItems.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Restaurant sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        No menu items available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        This restaurant hasn't set up their menu yet.
                    </Typography>
                </Box>
            ) : (
                <Box>
                    <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                        Live Menu
                    </Typography>

                    <Grid container spacing={3}>
                        {menuItems.map((item) => (
                            <Grid item xs={12} md={6} key={item.dishId}>
                                <Card
                                    sx={{
                                        height: '100%',
                                        opacity: item.available ? 1 : 0.6,
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            transform: item.available ? 'translateY(-2px)' : 'none',
                                            boxShadow: item.available ? 2 : 0,
                                        }
                                    }}
                                >
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                            <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold' }}>
                                                {item.name}
                                            </Typography>

                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {!item.available && (
                                                    <Chip
                                                        label="Unavailable"
                                                        color="error"
                                                        size="small"
                                                    />
                                                )}
                                                <Chip
                                                    icon={<Euro />}
                                                    label={item.price.toFixed(2)}
                                                    color="primary"
                                                    variant="outlined"
                                                    size="small"
                                                />
                                            </Box>
                                        </Box>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mb: 2 }}
                                        >
                                            {item.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            )}
        </Container>
    );
};

export default RestaurantLiveMenuPage;