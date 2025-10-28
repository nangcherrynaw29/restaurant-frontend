import React, { useState, useContext } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import SecurityContext from '../../context/SecurityContext'
import { createDishDraft } from '../../api/dishApi'
import {
    Box,
    Paper,
    Typography,
    Button,
    Breadcrumbs,
    Link,
    Card,
    CardContent,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Chip,
    Snackbar
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu'
import SaveIcon from '@mui/icons-material/Save'
import CancelIcon from '@mui/icons-material/Cancel'

function DishCreationPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { loggedInUser, logout } = useContext(SecurityContext)
    const [restaurantId, setRestaurantId] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })

    // Dish form state
    const [dish, setDish] = useState({
        name: '',
        type: '',
        description: '',
        pictureURL: ''
    })
    const [foodTagsInput, setFoodTagsInput] = useState('')
    const [priceInput, setPriceInput] = useState('')

    React.useEffect(() => {
        const stateRestaurantId = location.state?.restaurantId
        const storedRestaurantId = localStorage.getItem('currentRestaurantId')
        if (stateRestaurantId) setRestaurantId(stateRestaurantId)
        else if (storedRestaurantId) setRestaurantId(storedRestaurantId)
    }, [location])

    const handleBackToDishManagement = () => {
        navigate('/owner/dishes', { state: { restaurantId } })
    }

    const handleInputChange = (field: string, value: any) => {
        setDish(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async () => {
        if (!restaurantId) {
            setSnackbar({ open: true, message: 'Restaurant ID is missing', severity: 'error' })
            return
        }

        const tags = foodTagsInput.split(',').map(tag => tag.trim()).filter(Boolean)
        const price = parseFloat(priceInput)
        if (!dish.name || !dish.type || isNaN(price) || price <= 0) {
            setSnackbar({ open: true, message: 'Please fill in all required fields', severity: 'error' })
            return
        }

        try {
            setLoading(true)
            console.log('📤 Creating new dish:', { ...dish, price, foodTags: tags })

            await createDishDraft({
                restaurantId,
                ...dish,
                price,
                foodTags: tags
            })

            setSnackbar({ open: true, message: 'Dish created successfully!', severity: 'success' })

            setTimeout(() => {
                navigate('/owner/dishes', { state: { restaurantId } })
            }, 1500)
        } catch (error: any) {
            console.error('❌ Failed to create dish:', error)
            setSnackbar({ open: true, message: error.message || 'Failed to create dish', severity: 'error' })
        } finally {
            setLoading(false)
        }
    }

    const handleCloseSnackbar = () => setSnackbar(prev => ({ ...prev, open: false }))

    if (!restaurantId) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>Restaurant not found</Typography>
                <Button variant="contained" onClick={() => navigate('/owner')} startIcon={<ArrowBackIcon />}>
                    Back to Dashboard
                </Button>
            </Box>
        )
    }

    return (

        <Box sx={{ p: 3, maxWidth: 800, margin: '0 auto' }}>
            {/* Header */}
            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>

                        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <RestaurantMenuIcon /> Create New Dish
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Add a new dish to your restaurant menu
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">{loggedInUser}</Typography>
                        <Button variant="outlined" color="secondary" onClick={logout}>Logout</Button>
                    </Box>
                </Box>
            </Paper>

            {/* Create Dish Form */}
            <Card elevation={2}>
                <CardContent sx={{ p: 4 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField label="Dish Name *" fullWidth value={dish.name}
                                       onChange={(e) => handleInputChange('name', e.target.value)}
                                       placeholder="e.g., Margherita Pizza" required />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth required>
                                <InputLabel>Dish Type *</InputLabel>
                                <Select value={dish.type} label="Dish Type *"
                                        onChange={(e) => handleInputChange('type', e.target.value)}>
                                    <MenuItem value="STARTER">Starter</MenuItem>
                                    <MenuItem value="MAIN">Main Course</MenuItem>
                                    <MenuItem value="DESSERT">Dessert</MenuItem>

                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Price *"
                                type="number"
                                fullWidth
                                value={priceInput}
                                onChange={(e) => setPriceInput(e.target.value)}
                                placeholder="0.00"
                                inputProps={{ min: 0, step: 0.01 }}
                                required
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Description"
                                multiline
                                rows={4}
                                fullWidth
                                value={dish.description}
                                onChange={(e) => handleInputChange('description', e.target.value)}
                                placeholder="Describe your dish... (optional)"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Food Tags"
                                fullWidth
                                value={foodTagsInput}
                                onChange={(e) => setFoodTagsInput(e.target.value)}
                                placeholder="italian, pasta, vegetarian"
                                helperText="Separate tags with commas"
                            />
                            {foodTagsInput && (
                                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                    {foodTagsInput.split(',').map((tag, i) => {
                                        const trimmed = tag.trim()
                                        return trimmed ? <Chip key={i} label={trimmed} size="small" variant="outlined" /> : null
                                    })}
                                </Box>
                            )}
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Image URL"
                                fullWidth
                                value={dish.pictureURL}
                                onChange={(e) => handleInputChange('pictureURL', e.target.value)}
                                placeholder="https://example.com/dish-image.jpg (optional)"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                                <Button variant="outlined" startIcon={<CancelIcon />} onClick={handleBackToDishManagement} disabled={loading}>
                                    Cancel
                                </Button>
                                <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSubmit}
                                        disabled={loading || !dish.name || !dish.type || !priceInput}>
                                    {loading ? 'Creating...' : 'Create Dish'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Success/Error Snackbar */}
            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar} message={snackbar.message} />
        </Box>
    )
}

export default DishCreationPage
