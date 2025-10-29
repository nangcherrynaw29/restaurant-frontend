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
    Snackbar,
    Badge,
    IconButton,
    Drawer,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
} from '@mui/material';
import {
    ArrowBack,
    Restaurant,
    Euro,
    ShoppingCart,
    Add,
    Remove,
    Close
} from '@mui/icons-material';
import {
    getAllRestaurants,
    getRestaurantLiveMenu,
    type RestaurantDTO,
    type LiveMenuItem
} from '../../api/customerApi';
import { useBasket } from '../../context/BasketContext';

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
    const {
        items,
        addItem,
        removeItem,
        getTotalItems,
        getTotalPrice
    } = useBasket();

    const [menuItems, setMenuItems] = useState<LiveMenuItem[]>([]);
    const [restaurant, setRestaurant] = useState<RestaurantInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });
    const [basketOpen, setBasketOpen] = useState(false);

    useEffect(() => {
        if (restaurantId) {
            fetchRestaurantData();
        }
    }, [restaurantId]);

    const fetchRestaurantData = async () => {
        try {
            setLoading(true);
            setError(null);
            await Promise.all([fetchRestaurantMenu(), fetchRestaurantInfo()]);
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
        }
    };

    // In RestaurantLiveMenuPage.tsx - update handleAddToBasket
    const handleAddToBasket = async (dish: LiveMenuItem) => {
        if (!dish.available || !restaurantId) return;

        try {
            await addItem({
                dishId: dish.dishId,
                name: dish.name,
                price: dish.price
            }, restaurantId); // Pass restaurantId here

            setSnackbar({
                open: true,
                message: `${dish.name} added to basket!`
            });
        } catch (err: any) {
            setSnackbar({
                open: true,
                message: `Failed to add item: ${err.message}`
            });
        }
    };

    const handleRemoveFromBasket = (dishId: string) => {
        removeItem(dishId);
    };

    const getItemQuantity = (dishId: string): number => {
        const item = items.find(item => item.dishId === dishId);
        return item ? item.quantity : 0;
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
        <>
            <Container maxWidth="lg" sx={{ py: 4 }}>
                {/* Header with Basket Button */}
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Button
                            startIcon={<ArrowBack />}
                            onClick={() => navigate('/restaurants')}
                        >
                            Back to Restaurants
                        </Button>

                        <IconButton
                            onClick={() => setBasketOpen(true)}
                            sx={{ position: 'relative' }}
                        >
                            <Badge badgeContent={getTotalItems()} color="primary">
                                <ShoppingCart />
                            </Badge>
                        </IconButton>
                    </Box>

                    {restaurant && (
                        <Paper sx={{ p: 3, mb: 3 }}>
                            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                {restaurant.name}
                            </Typography>
                            <Stack spacing={1}>
                                <Chip label={restaurant.typeOfCuisine} color="primary" variant="outlined" />
                                <Typography variant="body1" color="text.secondary">
                                    {restaurant.address}
                                </Typography>
                                <Chip
                                    label={restaurant.manuallyClosed ? 'Temporarily Closed' : 'Open Now'}
                                    color={restaurant.manuallyClosed ? 'error' : 'success'}
                                    size="small"
                                />
                            </Stack>
                        </Paper>
                    )}
                </Box>

                {/* Error Alert */}
                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                {/* Menu Closed Warning */}
                {restaurant?.manuallyClosed && (
                    <Alert severity="warning" sx={{ mb: 3 }}>
                        This restaurant is temporarily closed.
                    </Alert>
                )}

                {/* Menu Items */}
                {menuItems.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Restaurant sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary">
                            No menu items available
                        </Typography>
                    </Box>
                ) : (
                    <Box>
                        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                            Menu
                        </Typography>

                        <Grid container spacing={2}>
                            {menuItems.map((item) => {
                                const quantity = getItemQuantity(item.dishId);
                                return (
                                    <Grid item xs={12} key={item.dishId}>
                                        <Card sx={{ opacity: item.available ? 1 : 0.6 }}>
                                            <CardContent>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <Box sx={{ flex: 1 }}>
                                                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                                            {item.name}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                                                            {item.description}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            <Chip
                                                                icon={<Euro />}
                                                                label={item.price.toFixed(2)}
                                                                color="primary"
                                                                variant="outlined"
                                                                size="small"
                                                            />
                                                            {quantity > 0 && (
                                                                <Typography variant="body2" color="primary">
                                                                    In basket: {quantity}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </Box>

                                                    <Button
                                                        variant="contained"
                                                        onClick={() => handleAddToBasket(item)}
                                                        disabled={!item.available}
                                                        sx={{ ml: 2 }}
                                                    >
                                                        Add to Basket
                                                    </Button>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Box>
                )}
            </Container>

            {/* Simple Basket Drawer */}
            <Drawer
                anchor="right"
                open={basketOpen}
                onClose={() => setBasketOpen(false)}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: 350,
                        p: 2
                    },
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Your Basket
                    </Typography>
                    <IconButton onClick={() => setBasketOpen(false)}>
                        <Close />
                    </IconButton>
                </Box>

                {items.length === 0 ? (
                    <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                        Your basket is empty
                    </Typography>
                ) : (
                    <>
                        <List>
                            {items.map((item) => (
                                <ListItem key={item.dishId} sx={{ px: 0 }}>
                                    <ListItemText
                                        primary={item.dishName}
                                        secondary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                                <Chip
                                                    icon={<Euro />}
                                                    label={(item.price * item.quantity).toFixed(2)}
                                                    size="small"
                                                />
                                                <Typography variant="body2">
                                                    Qty: {item.quantity}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        <IconButton
                                            onClick={() => handleRemoveFromBasket(item.dishId)}
                                            color="error"
                                            size="small"
                                        >
                                            <Remove />
                                        </IconButton>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>

                        <Box sx={{ mt: 'auto', pt: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6">
                                    Total:
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                    €{getTotalPrice().toFixed(2)}
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                fullWidth
                                size="large"
                                onClick={() => {
                                    setBasketOpen(false);
                                    navigate('/checkout'); // Navigate to checkout page
                                }}
                                disabled={getTotalItems() === 0}
                            >
                                Checkout ({getTotalItems()})
                            </Button>
                        </Box>
                    </>
                )}
            </Drawer>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
            />
        </>
    );
};

export default RestaurantLiveMenuPage;