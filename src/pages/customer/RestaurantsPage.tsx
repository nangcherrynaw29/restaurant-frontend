// src/pages/customer/RestaurantsPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    Container,
    Grid,
    Card,
    CardContent,
    CardMedia,
    Chip,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
    Alert,
    TextField,
    Stack,
    CardActions,
    Divider,
} from '@mui/material';
import { Restaurant, ArrowBack, Search, Place, Phone, Email } from '@mui/icons-material';
import { getAllRestaurants, getRestaurantsByCuisine } from '../../api/customerApi';
import type {RestaurantDTO} from '../../api/customerApi';

function RestaurantsPage() {
    const navigate = useNavigate();
    const [restaurants, setRestaurants] = useState<RestaurantDTO[]>([]);
    const [filteredRestaurants, setFilteredRestaurants] = useState<RestaurantDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCuisine, setSelectedCuisine] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [cuisines, setCuisines] = useState<string[]>([]);

    useEffect(() => {
        fetchRestaurants();
    }, []);

    useEffect(() => {
        filterRestaurants();
    }, [restaurants, selectedCuisine, searchTerm]);

    const fetchRestaurants = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getAllRestaurants();
            setRestaurants(data);

            // Extract unique cuisines
            const uniqueCuisines = Array.from(new Set(data.map(restaurant => restaurant.typeOfCuisine)))
                .filter(cuisine => cuisine) // Remove empty strings
                .sort();
            setCuisines(uniqueCuisines);
        } catch (err: any) {
            setError(err.message);
            console.error('Error fetching restaurants:', err);
        } finally {
            setLoading(false);
        }
    };

    const filterRestaurants = () => {
        let filtered = restaurants;

        // Filter by cuisine
        if (selectedCuisine !== 'all') {
            filtered = filtered.filter(restaurant =>
                restaurant.typeOfCuisine === selectedCuisine
            );
        }

        // Filter by search term
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(restaurant =>
                restaurant.name.toLowerCase().includes(term) ||
                restaurant.address.toLowerCase().includes(term) ||
                restaurant.typeOfCuisine.toLowerCase().includes(term)
            );
        }

        setFilteredRestaurants(filtered);
    };

    const handleCuisineChange = async (cuisine: string) => {
        setSelectedCuisine(cuisine);
        if (cuisine === 'all') {
            await fetchRestaurants();
        } else {
            try {
                setLoading(true);
                const data = await getRestaurantsByCuisine(cuisine);
                setRestaurants(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleViewMenu = (restaurantId: string) => {
        // Navigate to restaurant menu page
        navigate(`/restaurants/${restaurantId}/live-menu`);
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
                    onClick={() => navigate('/')}
                    sx={{ mb: 2 }}
                >
                    Back to Home
                </Button>

                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Discover Restaurants
                </Typography>

                <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
                    Explore our curated selection of amazing dining experiences
                </Typography>

                {/* Search and Filter Section */}
                <Card sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                variant="outlined"
                                placeholder="Search restaurants by name, address, or cuisine..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} />,
                                }}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Cuisine Type</InputLabel>
                                <Select
                                    value={selectedCuisine}
                                    label="Cuisine Type"
                                    onChange={(e) => handleCuisineChange(e.target.value)}
                                >
                                    <MenuItem value="all">All Cuisines</MenuItem>
                                    {cuisines.map((cuisine) => (
                                        <MenuItem key={cuisine} value={cuisine}>
                                            {cuisine}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </Card>
            </Box>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Results Count */}
            <Typography variant="h6" sx={{ mb: 2 }}>
                {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found
                {selectedCuisine !== 'all' && ` in ${selectedCuisine}`}
                {searchTerm && ` matching "${searchTerm}"`}
            </Typography>

            {/* Restaurants Grid */}
            {filteredRestaurants.length === 0 && !loading ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Restaurant sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                        No restaurants found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Try adjusting your search criteria or filter
                    </Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {filteredRestaurants.map((restaurant) => (
                        <Grid item xs={12} sm={6} md={4} key={restaurant.restaurantId}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 4,
                                    },
                                }}
                            >
                                {/* Restaurant Image */}
                                <CardMedia
                                    component="img"
                                    height="200"
                                    image={restaurant.pictureURL || '/api/placeholder/400/200'}
                                    alt={restaurant.name}
                                    sx={{
                                        objectFit: 'cover',
                                        backgroundColor: 'grey.100',
                                    }}
                                />

                                <CardContent sx={{ flexGrow: 1 }}>
                                    {/* Restaurant Name and Status */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                        <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                                            {restaurant.name}
                                        </Typography>
                                        <Chip
                                            label={restaurant.manuallyClosed ? 'Closed' : 'Open'}
                                            color={restaurant.manuallyClosed ? 'error' : 'success'}
                                            size="small"
                                        />
                                    </Box>

                                    {/* Cuisine Type */}
                                    <Chip
                                        label={restaurant.typeOfCuisine}
                                        variant="outlined"
                                        size="small"
                                        sx={{ mb: 2 }}
                                    />

                                    {/* Contact Information */}
                                    <Stack spacing={1} sx={{ mb: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Place sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
                                            <Typography variant="body2" color="text.secondary">
                                                {restaurant.address}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Phone sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
                                            <Typography variant="body2" color="text.secondary">
                                                {restaurant.phoneNumber}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Email sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
                                            <Typography variant="body2" color="text.secondary">
                                                {restaurant.email}
                                            </Typography>
                                        </Box>
                                    </Stack>

                                    {/* Additional Info */}
                                    <Typography variant="body2" color="text.secondary">
                                        Average dining time: {restaurant.defaultDuration} minutes
                                    </Typography>
                                </CardContent>

                                <Divider />

                                {/* Actions */}
                                <CardActions>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={() => handleViewMenu(restaurant.restaurantId)}
                                        disabled={restaurant.manuallyClosed}
                                    >
                                        {restaurant.manuallyClosed ? 'Temporarily Closed' : 'View Menu'}
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Container>
    );
}

export default RestaurantsPage;