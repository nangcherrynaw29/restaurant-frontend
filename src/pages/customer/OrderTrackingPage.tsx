// src/pages/customer/OrderTrackingPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Button,
    Box,
    Stepper,
    Step,
    StepLabel,
    Chip,
    Alert,
    CircularProgress,
    Divider,
    List,
    ListItem,
    ListItemText,
    Stack,
} from '@mui/material';
import { ArrowBack, Restaurant, Euro, Schedule, Check, Close, LocalShipping } from '@mui/icons-material';
import { getOrderTracking, type OrderTrackingResponse } from '../../api/basketApi';

// Updated order steps based on your backend OrderStatus
const orderSteps = [
    'PENDING',
    'ACCEPTED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'PICKED_UP',
    'DELIVERED'
];

// Special status for rejected orders
const rejectedStatus = 'REJECTED';

const OrderTrackingPage: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<OrderTrackingResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (orderId) {
            fetchOrderTracking();
        }
    }, [orderId]);

    const fetchOrderTracking = async () => {
        try {
            setLoading(true);
            setError(null);
            const orderData = await getOrderTracking(orderId!);
            setOrder(orderData);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getActiveStep = (status: string) => {
        if (status === rejectedStatus) return -1; // Special case for rejected orders
        return orderSteps.indexOf(status);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'DELIVERED':
                return 'success';
            case 'REJECTED':
                return 'error';
            case 'PENDING':
                return 'default';
            default:
                return 'primary';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'DELIVERED':
                return <Check />;
            case 'REJECTED':
                return <Close />;
            case 'PICKED_UP':
            case 'READY_FOR_PICKUP':
                return <LocalShipping />;
            default:
                return <Schedule />;
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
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
        <Container maxWidth="md" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/')}
                    sx={{ mb: 2 }}
                >
                    Back to Home
                </Button>
                <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Order Tracking
                </Typography>
                {order && (
                    <Typography variant="body1" color="text.secondary">
                        Order #: {order.orderId.substring(0, 8).toUpperCase()}
                    </Typography>
                )}
            </Box>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {order && (
                <Stack spacing={3}>
                    {/* Order Status */}
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                            Order Status
                        </Typography>

                        {order.status === rejectedStatus ? (
                            // Special display for rejected orders
                            <Box sx={{ textAlign: 'center', py: 2 }}>
                                <Close sx={{ fontSize: 48, color: 'error.main', mb: 2 }} />
                                <Typography variant="h6" color="error" gutterBottom>
                                    Order Rejected
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    The restaurant was unable to accept your order.
                                </Typography>
                            </Box>
                        ) : (
                            // Normal order progress
                            <>
                                <Stepper activeStep={getActiveStep(order.status)} sx={{ mt: 2 }}>
                                    {orderSteps.map((label) => (
                                        <Step key={label}>
                                            <StepLabel>
                                                {label.replace(/_/g, ' ')}
                                            </StepLabel>
                                        </Step>
                                    ))}
                                </Stepper>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                                    <Chip
                                        icon={getStatusIcon(order.status)}
                                        label={order.status.replace(/_/g, ' ')}
                                        color={getStatusColor(order.status)}
                                        variant="filled"
                                    />
                                    <Typography variant="body2" color="text.secondary">
                                        Ordered on {formatDate(order.createdAt)}
                                    </Typography>
                                </Box>

                                {/* Status descriptions */}
                                {order.status === 'PENDING' && (
                                    <Alert severity="info" sx={{ mt: 2 }}>
                                        Your order is pending acceptance. The restaurant has 5 minutes to accept or reject it.
                                    </Alert>
                                )}
                                {order.status === 'ACCEPTED' && (
                                    <Alert severity="success" sx={{ mt: 2 }}>
                                        Order accepted! The restaurant is preparing your food.
                                    </Alert>
                                )}
                                {order.status === 'PREPARING' && (
                                    <Alert severity="warning" sx={{ mt: 2 }}>
                                        Your order is being prepared. Please wait patiently.
                                    </Alert>
                                )}
                                {order.status === 'READY_FOR_PICKUP' && (
                                    <Alert severity="info" sx={{ mt: 2 }}>
                                        Your order is ready for pickup! The delivery service will collect it soon.
                                    </Alert>
                                )}
                                {order.status === 'PICKED_UP' && (
                                    <Alert severity="info" sx={{ mt: 2 }}>
                                        Your order has been picked up and is on its way to you!
                                    </Alert>
                                )}
                                {order.status === 'DELIVERED' && (
                                    <Alert severity="success" sx={{ mt: 2 }}>
                                        Order delivered! Enjoy your meal!
                                    </Alert>
                                )}
                            </>
                        )}
                    </Paper>

                    {/* Order Items */}
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                            Order Items
                        </Typography>
                        <List>
                            {order.items.map((item, index) => (
                                <React.Fragment key={item.dishId}>
                                    <ListItem sx={{ px: 0 }}>
                                        <ListItemText
                                            primary={item.dishName}
                                            secondary={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                                                    <Chip
                                                        icon={<Euro />}
                                                        label={item.price.toFixed(2)}
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                    <Typography variant="body2">
                                                        Quantity: {item.quantity}
                                                    </Typography>
                                                </Box>
                                            }
                                        />
                                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                            €{(item.price * item.quantity).toFixed(2)}
                                        </Typography>
                                    </ListItem>
                                    {index < order.items.length - 1 && <Divider />}
                                </React.Fragment>
                            ))}
                        </List>

                        <Divider sx={{ my: 2 }} />

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6">Total</Typography>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                €{order.totalPrice.toFixed(2)}
                            </Typography>
                        </Box>
                    </Paper>

                    {/* Order Information */}
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                            Order Information
                        </Typography>
                        <Stack spacing={1}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary">Order ID:</Typography>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                    {order.orderId}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary">Restaurant ID:</Typography>
                                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                    {order.restaurantId}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary">Order Date:</Typography>
                                <Typography variant="body2">{formatDate(order.createdAt)}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" color="text.secondary">Current Status:</Typography>
                                <Chip
                                    size="small"
                                    label={order.status.replace(/_/g, ' ')}
                                    color={getStatusColor(order.status)}
                                />
                            </Box>
                        </Stack>
                    </Paper>

                    {/* Actions */}
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Button
                            variant="outlined"
                            onClick={() => navigate('/restaurants')}
                            startIcon={<Restaurant />}
                        >
                            Order Again
                        </Button>
                        <Button
                            variant="contained"
                            onClick={fetchOrderTracking}
                            startIcon={<Schedule />}
                        >
                            Refresh Status
                        </Button>
                        {order.status === 'REJECTED' && (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => navigate('/restaurants')}
                            >
                                Browse Other Restaurants
                            </Button>
                        )}
                    </Box>
                </Stack>
            )}
        </Container>
    );
};

export default OrderTrackingPage;