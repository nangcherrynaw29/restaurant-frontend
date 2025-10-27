import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Typography, Container } from '@mui/material'

function RestaurantsPage() {
    const navigate = useNavigate()

    return (
        <Container>
            <Box sx={{ py: 4 }}>
                <Button onClick={() => navigate('/')} sx={{ mb: 2 }}>
                    Back to Home
                </Button>
                <Typography variant="h4" gutterBottom>
                    Restaurants
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Customer restaurant browsing coming soon...
                </Typography>
            </Box>
        </Container>
    )
}

export default RestaurantsPage