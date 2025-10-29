import React, { useState, useEffect } from 'react';
import {
    Container,
    Paper,
    Typography,
    Button,
    Box,
    Card,
    CardContent,
    Chip,
    Alert,
    CircularProgress,
    Divider,
    List,
    ListItem,
    ListItemText,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
} from '@mui/material';
import {
    Check,
    Close,
    Schedule,
    LocalShipping,
    Euro,
    Refresh,
    ArrowBack
} from '@mui/icons-material';
import {
    getRestaurantOrders,
    acceptOrder,
    rejectOrder,
    markOrderPreparing,
    markOrderReady,
    type Order
} from '../../api/restaurantOrderApi';
import { useLocation, useNavigate } from 'react-router-dom';

const RestaurantOrdersPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const restaurantId = location.state?.restaurantId;

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [rejectReason, setRejectReason] = useState('');

    // Check if restaurantId is available
    if (!restaurantId) {
        return (
            <Container>
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="error" gutterBottom>
                        Restaurant information not available
                    </Typography>
                    <Button
                        variant="contained"
                        onClick={() => navigate('/owner')}
                        startIcon={<ArrowBack />}
                    >
                        Back to Dashboard
                    </Button>
                </Box>
            </Container>
        );
    }

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError(null);
            const ordersData = await getRestaurantOrders(restaurantId);
            console.log('📦 Orders data from API:', ordersData);
            setOrders(ordersData);
        } catch (err: any) {
            setError(err.message);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [restaurantId]);

    // Safe ID handling - since ID might be an object with id property
    const getOrderId = (order: Order): string => {
        if (!order.id) return 'unknown';

        // Handle both string ID and object ID
        if (typeof order.id === 'string') {
            return order.id;
        } else if (order.id && typeof order.id === 'object' && 'id' in order.id) {
            return (order.id as any).id;
        } else {
            return String(order.id);
        }
    };

    // Format address from the address object
    const formatAddress = (address: any): string => {
        if (!address) return 'No address provided';

        if (typeof address === 'string') {
            return address;
        }

        // Handle address object with street, number, postalCode, city
        if (address.street && address.number && address.city) {
            return `${address.street} ${address.number}, ${address.postalCode || ''} ${address.city}`.trim();
        }

        return 'Invalid address format';
    };

    const handleAcceptOrder = async (order: Order) => {
        try {
            const orderId = getOrderId(order);
            const updatedOrder = await acceptOrder(orderId);
            setOrders(prev => prev.map(o =>
                getOrderId(o) === orderId ? updatedOrder : o
            ));
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleRejectOrder = async () => {
        if (!selectedOrder) return;

        try {
            const orderId = getOrderId(selectedOrder);
            const updatedOrder = await rejectOrder(orderId, { reason: rejectReason });
            setOrders(prev => prev.map(o =>
                getOrderId(o) === orderId ? updatedOrder : o
            ));
            setRejectDialogOpen(false);
            setSelectedOrder(null);
            setRejectReason('');
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleMarkPreparing = async (order: Order) => {
        try {
            const orderId = getOrderId(order);
            const updatedOrder = await markOrderPreparing(orderId);
            setOrders(prev => prev.map(o =>
                getOrderId(o) === orderId ? updatedOrder : o
            ));
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleMarkReady = async (order: Order) => {
        try {
            const orderId = getOrderId(order);
            const updatedOrder = await markOrderReady(orderId);
            setOrders(prev => prev.map(o =>
                getOrderId(o) === orderId ? updatedOrder : o
            ));
        } catch (err: any) {
            setError(err.message);
        }
    };

    const openRejectDialog = (order: Order) => {
        setSelectedOrder(order);
        setRejectDialogOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'ACCEPTED': return 'info';
            case 'PREPARING': return 'primary';
            case 'READY_FOR_PICKUP': return 'success';
            case 'REJECTED': return 'error';
            case 'PICKED_UP': return 'secondary';
            case 'DELIVERED': return 'success';
            default: return 'default';
        }
    };

    const getStatusActions = (order: Order) => {
        switch (order.status) {
            case 'PENDING':
                return (
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Button
                            variant="contained"
                            color="success"
                            size="small"
                            startIcon={<Check />}
                            onClick={() => handleAcceptOrder(order)}
                        >
                            Accept
                        </Button>
                        <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<Close />}
                            onClick={() => openRejectDialog(order)}
                        >
                            Reject
                        </Button>
                    </Box>
                );
            case 'ACCEPTED':
                return (
                    <Button
                        variant="contained"
                        size="small"
                        startIcon={<Schedule />}
                        onClick={() => handleMarkPreparing(order)}
                    >
                        Start Preparing
                    </Button>
                );
            case 'PREPARING':
                return (
                    <Button
                        variant="contained"
                        color="success"
                        size="small"
                        startIcon={<LocalShipping />}
                        onClick={() => handleMarkReady(order)}
                    >
                        Mark Ready
                    </Button>
                );
            case 'READY_FOR_PICKUP':
                return (
                    <Chip
                        label="Ready for Pickup"
                        color="success"
                        variant="filled"
                    />
                );
            case 'REJECTED':
                return (
                    <Chip
                        label="Rejected"
                        color="error"
                        variant="filled"
                    />
                );
            case 'PICKED_UP':
            case 'DELIVERED':
                return (
                    <Chip
                        label={order.status.replace(/_/g, ' ')}
                        color="success"
                        variant="filled"
                    />
                );
            default:
                return null;
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    // Safe ID formatting function
    const formatOrderId = (order: Order): string => {
        const id = getOrderId(order);
        if (!id) return 'N/A';

        const idString = String(id);
        return idString.length > 8 ? idString.substring(0, 8).toUpperCase() : idString.toUpperCase();
    };

    if (loading && orders.length === 0) {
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
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                            Order Management
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Manage and track incoming orders
                        </Typography>
                    </Box>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate('/owner')}
                    >
                        Back to Dashboard
                    </Button>
                </Box>
            </Box>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {/* Refresh Button */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                <Button
                    variant="outlined"
                    startIcon={<Refresh />}
                    onClick={fetchOrders}
                    disabled={loading}
                >
                    Refresh Orders
                </Button>
            </Box>

            {/* Orders List */}
            <Stack spacing={3}>
                {orders.length === 0 ? (
                    <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">
                            No orders yet
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            New orders will appear here when customers place them.
                        </Typography>
                    </Paper>
                ) : (
                    orders.map((order) => {
                        const orderId = getOrderId(order);
                        return (
                            <Card key={orderId} elevation={2}>
                                <CardContent>
                                    {/* Order Header */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                        <Box>
                                            <Typography variant="h6" gutterBottom>
                                                Order #{formatOrderId(order)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {formatDate(order.createdAt)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Chip
                                                label={order.status.replace(/_/g, ' ')}
                                                color={getStatusColor(order.status)}
                                            />
                                            <Typography variant="h6" color="primary">
                                                €{order.totalPrice?.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Customer Info */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Customer Information
                                        </Typography>
                                        <Typography variant="body2">
                                            {order.customer?.name} • {order.customer?.email} • {order.customer?.phoneNumber}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {formatAddress(order.deliveryAddress)}
                                        </Typography>
                                    </Box>

                                    {/* Order Items */}
                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Order Items
                                        </Typography>
                                        <List dense>
                                            {order.items?.map((item, index) => (
                                                <ListItem key={item.dishId || index} sx={{ px: 0 }}>
                                                    <ListItemText
                                                        primary={`${item.dishName} × ${item.quantity}`}
                                                        secondary={
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                                                <Chip
                                                                    icon={<Euro />}
                                                                    label={`€${item.price?.toFixed(2)}`}
                                                                    size="small"
                                                                    variant="outlined"
                                                                />
                                                                <Typography variant="body2">
                                                                    Subtotal: €{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                                                                </Typography>
                                                            </Box>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Box>

                                    {/* Actions */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Order ID: {orderId}
                                        </Typography>
                                        {getStatusActions(order)}
                                    </Box>
                                </CardContent>
                            </Card>
                        );
                    })
                )}
            </Stack>

            {/* Reject Order Dialog */}
            <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Reject Order</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Are you sure you want to reject order #{selectedOrder ? formatOrderId(selectedOrder) : ''}?
                    </Typography>
                    <TextField
                        label="Reason for rejection (optional)"
                        multiline
                        rows={3}
                        fullWidth
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Provide a reason for rejection..."
                        variant="outlined"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleRejectOrder}
                        color="error"
                        variant="contained"
                    >
                        Reject Order
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default RestaurantOrdersPage;