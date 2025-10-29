import React, { useState, useEffect } from 'react'
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Chip,
    Grid,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    OutlinedInput,
    Checkbox,
    ListItemText,
    InputAdornment,
    IconButton
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import {
    getRestaurantDishes,
    publishDish,
    unpublishDish,
    markDishOutOfStock,
    markDishInStock,
    type Dish
} from '../../api/dishApi'
import { Clear } from '@mui/icons-material'

interface Props {
    restaurantId: string
}

// Filter options
type StatusFilter = 'ALL' | 'PUBLISHED' | 'UNPUBLISHED'

function DishManager({ restaurantId }: Props) {
    const navigate = useNavigate()
    const [dishes, setDishes] = useState<Dish[]>([])
    const [filteredDishes, setFilteredDishes] = useState<Dish[]>([])
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
    const [dishTypeFilter, setDishTypeFilter] = useState<string[]>([])
    const [foodTagFilter, setFoodTagFilter] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        loadDishes()
    }, [restaurantId])

    // Apply filter whenever dishes or filter values change
    useEffect(() => {
        applyFilter()
    }, [dishes, statusFilter, dishTypeFilter, foodTagFilter])

    const loadDishes = async () => {
        try {
            setLoading(true)
            setError(null)
            const dishesData = await getRestaurantDishes(restaurantId)
            setDishes(Array.isArray(dishesData) ? dishesData : [])
        } catch (err) {
            console.error(' Failed to load dishes:', err)
            setError('Failed to load dishes')
            setDishes([])
        } finally {
            setLoading(false)
        }
    }

    const applyFilter = () => {
        let filtered = dishes

        // Apply status filter
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(dish => dish.status === statusFilter)
        }

        // Apply dish type filter
        if (dishTypeFilter.length > 0) {
            filtered = filtered.filter(dish =>
                dish.type && dishTypeFilter.includes(dish.type)
            )
        }

        // Apply food tag filter
        if (foodTagFilter.length > 0) {
            filtered = filtered.filter(dish =>
                dish.foodTags && dish.foodTags.some(tag => foodTagFilter.includes(tag))
            )
        }

        setFilteredDishes(filtered)
    }

    const handleStatusFilterChange = (event: any) => {
        setStatusFilter(event.target.value as StatusFilter)
    }

    const handleDishTypeFilterChange = (event: any) => {
        const value = event.target.value
        setDishTypeFilter(typeof value === 'string' ? value.split(',') : value)
    }

    const handleFoodTagFilterChange = (event: any) => {
        const value = event.target.value
        setFoodTagFilter(typeof value === 'string' ? value.split(',') : value)
    }

    const clearAllFilters = () => {
        setStatusFilter('ALL')
        setDishTypeFilter([])
        setFoodTagFilter([])
    }

    const handlePublish = async (dishId: string) => {
        try {
            await publishDish(dishId)
            loadDishes()
        } catch (err) {
            console.error('Failed to publish dish:', err)
            setError('Failed to publish dish')
        }
    }

    const handleUnpublish = async (dishId: string) => {
        try {
            await unpublishDish(dishId)
            loadDishes()
        } catch (err) {
            console.error('Failed to unpublish dish:', err)
            setError('Failed to unpublish dish')
        }
    }

    const handleStockToggle = async (dish: Dish) => {
        try {
            if (dish.inStock) {
                await markDishOutOfStock(dish.dishId)
            } else {
                await markDishInStock(dish.dishId)
            }
            loadDishes()
        } catch (err) {
            console.error('Failed to update stock status:', err)
            setError('Failed to update stock status')
        }
    }

    // Get unique dish types from all dishes
    const getUniqueDishTypes = (): string[] => {
        const types = dishes
            .map(dish => dish.type)
            .filter((type): type is string => !!type) // Filter out undefined/null
        return Array.from(new Set(types)).sort()
    }

    // Get unique food tags from all dishes
    const getUniqueFoodTags = (): string[] => {
        const allTags = dishes
            .flatMap(dish => dish.foodTags || [])
            .filter((tag): tag is string => !!tag) // Filter out undefined/null
        return Array.from(new Set(allTags)).sort()
    }

    const hasActiveFilters = statusFilter !== 'ALL' || dishTypeFilter.length > 0 || foodTagFilter.length > 0

    if (loading) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography>Loading dishes...</Typography>
            </Box>
        )
    }

    if (error) {
        return (
            <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography color="error" gutterBottom>{error}</Typography>
                <Button variant="contained" onClick={loadDishes}>Retry</Button>
            </Box>
        )
    }

    const uniqueDishTypes = getUniqueDishTypes()
    const uniqueFoodTags = getUniqueFoodTags()

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Paper elevation={1} sx={{ p: 2, mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h5">Dish Management</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="contained"
                        onClick={() => navigate('/owner/dashboard')}
                    >
                        Owner Dashboard
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => navigate('/owner/dishes/create', { state: { restaurantId } })}
                    >
                        Create New Dish
                    </Button>
                </Box>
            </Paper>

            {/* Filter Section */}
            <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Filter Dishes</Typography>
                    {hasActiveFilters && (
                        <Button
                            startIcon={<Clear />}
                            onClick={clearAllFilters}
                            size="small"
                        >
                            Clear All
                        </Button>
                    )}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                    {/* Status Filter */}
                    <FormControl sx={{ minWidth: 200 }} size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={handleStatusFilterChange}
                        >
                            <MenuItem value="ALL">All Status</MenuItem>
                            <MenuItem value="PUBLISHED">Published</MenuItem>
                            <MenuItem value="UNPUBLISHED">Unpublished</MenuItem>
                        </Select>
                    </FormControl>

                    {/* Dish Type Filter */}
                    {uniqueDishTypes.length > 0 && (
                        <FormControl sx={{ minWidth: 200 }} size="small">
                            <InputLabel>Dish Type</InputLabel>
                            <Select
                                multiple
                                value={dishTypeFilter}
                                onChange={handleDishTypeFilterChange}
                                input={<OutlinedInput label="Dish Type" />}
                                renderValue={(selected) => selected.join(', ')}
                                endAdornment={
                                    dishTypeFilter.length > 0 && (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                onClick={() => setDishTypeFilter([])}
                                                edge="end"
                                            >
                                                <Clear />
                                            </IconButton>
                                        </InputAdornment>
                                    )
                                }
                            >
                                {uniqueDishTypes.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        <Checkbox checked={dishTypeFilter.indexOf(type) > -1} />
                                        <ListItemText primary={type} />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                    {/* Food Tag Filter */}
                    {uniqueFoodTags.length > 0 && (
                        <FormControl sx={{ minWidth: 200 }} size="small">
                            <InputLabel>Food Tags</InputLabel>
                            <Select
                                multiple
                                value={foodTagFilter}
                                onChange={handleFoodTagFilterChange}
                                input={<OutlinedInput label="Food Tags" />}
                                renderValue={(selected) => selected.join(', ')}
                                endAdornment={
                                    foodTagFilter.length > 0 && (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                onClick={() => setFoodTagFilter([])}
                                                edge="end"
                                            >
                                                <Clear />
                                            </IconButton>
                                        </InputAdornment>
                                    )
                                }
                            >
                                {uniqueFoodTags.map((tag) => (
                                    <MenuItem key={tag} value={tag}>
                                        <Checkbox checked={foodTagFilter.indexOf(tag) > -1} />
                                        <ListItemText primary={tag} />
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                    {/* Results Counter */}
                    <Chip
                        label={`${filteredDishes.length} dish${filteredDishes.length !== 1 ? 'es' : ''}`}
                        variant="outlined"
                        color={hasActiveFilters ? "primary" : "default"}
                    />
                </Box>

                {/* Active Filter Chips */}
                {hasActiveFilters && (
                    <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {statusFilter !== 'ALL' && (
                            <Chip
                                label={`Status: ${statusFilter}`}
                                onDelete={() => setStatusFilter('ALL')}
                                size="small"
                            />
                        )}
                        {dishTypeFilter.map(type => (
                            <Chip
                                key={type}
                                label={`Type: ${type}`}
                                onDelete={() => setDishTypeFilter(dishTypeFilter.filter(t => t !== type))}
                                size="small"
                            />
                        ))}
                        {foodTagFilter.map(tag => (
                            <Chip
                                key={tag}
                                label={`Tag: ${tag}`}
                                onDelete={() => setFoodTagFilter(foodTagFilter.filter(t => t !== tag))}
                                size="small"
                            />
                        ))}
                    </Box>
                )}
            </Paper>

            {/* Dishes Grid */}
            <Grid container spacing={3}>
                {filteredDishes.length === 0 ? (
                    <Grid item xs={12}>
                        <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="h6" gutterBottom>
                                {dishes.length === 0 ? 'No dishes found' : 'No dishes match your filters'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                {dishes.length === 0
                                    ? 'Create your first dish to get started'
                                    : 'Try changing your filter criteria'
                                }
                            </Typography>
                            {dishes.length === 0 && (
                                <Button
                                    variant="contained"
                                    sx={{ mt: 2 }}
                                    onClick={() => navigate('/owner/dishes/create', { state: { restaurantId } })}
                                >
                                    Create New Dish
                                </Button>
                            )}
                            {hasActiveFilters && (
                                <Button
                                    variant="outlined"
                                    sx={{ mt: 2, ml: 1 }}
                                    onClick={clearAllFilters}
                                >
                                    Clear Filters
                                </Button>
                            )}
                        </Paper>
                    </Grid>
                ) : (
                    filteredDishes.map((dish) => (
                        <Grid item xs={12} md={6} lg={4} key={dish.dishId}>
                            <Card elevation={2}>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>{dish.name}</Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Chip
                                            label={dish.status}
                                            color={dish.status === 'PUBLISHED' ? 'success' : dish.status === 'UNPUBLISHED' ? 'warning' : 'default'}
                                            size="small"
                                            sx={{ mr: 1 }}
                                        />
                                        <Chip
                                            label={dish.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                                            color={dish.inStock ? 'success' : 'error'}
                                            size="small"
                                        />
                                        {dish.type && (
                                            <Chip
                                                label={dish.type}
                                                variant="outlined"
                                                size="small"
                                                sx={{ ml: 1 }}
                                            />
                                        )}
                                    </Box>

                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        {dish.description}
                                    </Typography>

                                    <Typography variant="h6" color="primary" gutterBottom>
                                        €{dish.price.toFixed(2)}
                                    </Typography>

                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {dish.foodTags?.map((tag, i) => (
                                            <Chip key={i} label={tag} size="small" variant="outlined" />
                                        ))}
                                    </Box>

                                    {/* Actions */}
                                    <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {dish.status === 'PUBLISHED' ? (
                                            <Button size="small" variant="outlined" onClick={() => handleUnpublish(dish.dishId)}>
                                                Unpublish
                                            </Button>
                                        ) : (
                                            <Button size="small" variant="contained" onClick={() => handlePublish(dish.dishId)}>
                                                Publish
                                            </Button>
                                        )}

                                        <Button
                                            size="small"
                                            variant={dish.inStock ? 'outlined' : 'contained'}
                                            color={dish.inStock ? 'error' : 'success'}
                                            onClick={() => handleStockToggle(dish)}
                                        >
                                            {dish.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                )}
            </Grid>
        </Box>
    )
}

export default DishManager