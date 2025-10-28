import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import DishManagement from './DishManager'
import { Box, Button, Typography } from '@mui/material'

function DishManagementPage() {
    const location = useLocation()
    const navigate = useNavigate()
    const restaurantId = location.state?.restaurantId

    if (!restaurantId) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                    Restaurant information not available
                </Typography>
                <Button variant="contained" onClick={() => navigate('/owner')}>
                    Back to Dashboard
                </Button>
            </Box>
        )
    }

    return <DishManagement restaurantId={restaurantId} />
}

export default DishManagementPage