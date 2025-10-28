import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import SecurityContext from '../context/SecurityContext'

// Minimal MUI imports
import { Box, Button, Typography, Card, CardContent } from '@mui/material'

function LandingPage() {
    const navigate = useNavigate()
    const { isAuthenticated, login } = useContext(SecurityContext)

    const handleCustomerClick = () => {
        navigate('/restaurants')
    }

    const handleOwnerClick = () => {
        if (isAuthenticated()) {
            navigate('/owner')
        } else {
            login()
        }
    }

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
            <Box sx={{ textAlign: 'center', maxWidth: 800 }}>
                <Typography variant="h3" gutterBottom>
                    Keep Dishes Going
                </Typography>
                <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
                    Fresh food, delivered fast
                </Typography>

                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Card sx={{ width: 300 }}>
                        <CardContent>
                            <Typography variant="h5" gutterBottom>
                                I'm a Customer
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Browse restaurants and order food
                            </Typography>
                            <Button variant="contained" fullWidth onClick={handleCustomerClick}>
                                Explore
                            </Button>
                        </CardContent>
                    </Card>

                    <Card sx={{ width: 300 }}>
                        <CardContent>
                            <Typography variant="h5" gutterBottom>
                                I'm a Restaurant Owner
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Manage your menu and orders
                            </Typography>
                            <Button variant="outlined" fullWidth onClick={handleOwnerClick}>
                                {isAuthenticated() ? 'Go to Dashboard' : 'Manage Restaurant'}
                            </Button>
                        </CardContent>
                    </Card>
                </Box>
            </Box>
        </Box>
    )
}

export default LandingPage