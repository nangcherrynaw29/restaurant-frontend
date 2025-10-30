// src/pages/customer/CheckoutPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    Alert,
    Divider,
    Stack,
} from '@mui/material';
import { ArrowBack, Euro } from '@mui/icons-material';
import { useBasket } from '../../context/BasketContext';
import { placeOrder, canCheckout } from '../../api/basketApi';

const CheckoutPage: React.FC = () => {
    const navigate = useNavigate();
    const { items, basketId, restaurantId, getTotalPrice, clearBasket } = useBasket();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Customer form state
    const [customerInfo, setCustomerInfo] = useState({
        customerName: '',
        customerEmail: '',
        phoneNumber: '',
        deliveryStreet: '',
        deliveryNumber: '',
        deliveryPostalCode: '',
        deliveryCity: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCustomerInfo(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePlaceOrder = async () => {
        try {
            setLoading(true);
            setError(null);

            if (!basketId) {
                throw new Error('No active basket found');
            }

            if (items.length === 0) {
                throw new Error('Your basket is empty');
            }

            // Check if we can checkout (items still available)
            const canCheckoutResult = await canCheckout(basketId);
            if (!canCheckoutResult) {
                throw new Error('Some items are no longer available. Please update your basket.');
            }

            // Place the order with real basket ID
            const order = await placeOrder({
                basketId: basketId,
                ...customerInfo
            });
            
            // Extract the order ID properly - it might be nested
            let orderId = order.id;

            // If id is an object, extract the actual ID
            if (orderId && typeof orderId === 'object') {
                if (orderId.id) {
                    orderId = orderId.id; // Handle nested id object
                } else {
                    // Try to stringify or use the first property
                    orderId = String(orderId);
                }
            }

            if (!orderId) {
                throw new Error('No order ID received from server');
            }

            // Clear basket and navigate to success
            clearBasket();
            navigate(`/order-tracking/${orderId}`);


        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = () => {
        return (
            customerInfo.customerName &&
            customerInfo.customerEmail &&
            customerInfo.phoneNumber &&
            customerInfo.deliveryStreet &&
            customerInfo.deliveryNumber &&
            customerInfo.deliveryPostalCode &&
            customerInfo.deliveryCity &&
            items.length > 0 &&
            basketId
        );
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate(-1)}
                    sx={{ mb: 2 }}
                >
                    Back to Menu
                </Button>
                <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Checkout
                </Typography>
            </Box>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                {/* Customer Form */}
                <Box sx={{ flex: 2 }}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Customer Information
                        </Typography>

                        <Stack spacing={2}>
                            <TextField
                                required
                                fullWidth
                                label="Full Name"
                                name="customerName"
                                value={customerInfo.customerName}
                                onChange={handleInputChange}
                            />
                            <TextField
                                required
                                fullWidth
                                label="Email"
                                name="customerEmail"
                                type="email"
                                value={customerInfo.customerEmail}
                                onChange={handleInputChange}
                            />
                            <TextField
                                required
                                fullWidth
                                label="Phone Number"
                                name="phoneNumber"
                                value={customerInfo.phoneNumber}
                                onChange={handleInputChange}
                            />
                        </Stack>

                        <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
                            Delivery Address
                        </Typography>

                        <Stack spacing={2}>
                            <TextField
                                required
                                fullWidth
                                label="Street"
                                name="deliveryStreet"
                                value={customerInfo.deliveryStreet}
                                onChange={handleInputChange}
                            />
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <TextField
                                    required
                                    label="Number"
                                    name="deliveryNumber"
                                    value={customerInfo.deliveryNumber}
                                    onChange={handleInputChange}
                                    sx={{ width: 120 }}
                                />
                                <TextField
                                    required
                                    label="Postal Code"
                                    name="deliveryPostalCode"
                                    value={customerInfo.deliveryPostalCode}
                                    onChange={handleInputChange}
                                    sx={{ width: 120 }}
                                />
                            </Box>
                            <TextField
                                required
                                fullWidth
                                label="City"
                                name="deliveryCity"
                                value={customerInfo.deliveryCity}
                                onChange={handleInputChange}
                            />
                        </Stack>
                    </Paper>
                </Box>

                {/* Order Summary */}
                <Box sx={{ flex: 1 }}>
                    <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
                        <Typography variant="h6" gutterBottom>
                            Order Summary
                        </Typography>

                        {items.map((item) => (
                            <Box key={item.dishId} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                                <Typography variant="body2">
                                    {item.dishName} × {item.quantity}
                                </Typography>
                                <Typography variant="body2">
                                    €{(item.price * item.quantity).toFixed(2)}
                                </Typography>
                            </Box>
                        ))}

                        <Divider sx={{ my: 2 }} />

                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="h6">Total</Typography>
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                €{getTotalPrice().toFixed(2)}
                            </Typography>
                        </Box>

                        <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            onClick={handlePlaceOrder}
                            disabled={!isFormValid() || loading}
                            sx={{ mt: 2 }}
                        >
                            {loading ? 'Placing Order...' : `Place Order - €${getTotalPrice().toFixed(2)}`}
                        </Button>

                        {basketId && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
                                Basket: {basketId.substring(0, 8)}...
                            </Typography>
                        )}
                    </Paper>
                </Box>
            </Box>
        </Container>
    );
};

export default CheckoutPage;