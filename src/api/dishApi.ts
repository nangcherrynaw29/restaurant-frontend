import axios from 'axios'

export interface Dish {
    dishId: string
    restaurantId: string
    name: string
    type: string // DishType enum as string
    foodTags: string[]
    description: string
    price: number
    pictureURL: string
    status: string // "DRAFT", "PUBLISHED", "UNPUBLISHED"
    inStock: boolean
}

export interface CreateDraftDto {
    restaurantId: string
    name: string
    type: string
    foodTags: string[]
    description: string
    price: number
    pictureURL: string
}
//havent implemented in UI
export interface EditDraftDto {
    name: string
    type: string
    foodTags: string[]
    description: string
    price: number
    pictureURL: string
}
const API_BASE = 'http://localhost:8080/api'

// Dish API functions
export const getRestaurantDishes = async (restaurantId: string): Promise<Dish[]> => {
    try {
        console.log(' Fetching dishes for restaurant:', restaurantId)

        // Use the correct URL - your backend is at /api/dishes
        const response = await axios.get(`${API_BASE}/dishes/${restaurantId}`)

        console.log(' Dishes API response:', response.data)
        console.log(' Is array?', Array.isArray(response.data))

        if (Array.isArray(response.data)) {
            return response.data
        } else {
            console.error(' Dishes data is not an array:', response.data)
            return []
        }

    } catch (error: any) {
        console.error(' Failed to fetch dishes:', error)
        console.error(' Error status:', error.response?.status)
        console.error(' Error data:', error.response?.data)
        return []
    }
}

export const createDishDraft = async (data: CreateDraftDto): Promise<Dish> => {
    const response = await axios.post(`${API_BASE}/dishes/draft`, data)
    return response.data
}

export const editDishDraft = async (dishId: string, data: EditDraftDto): Promise<Dish> => {
    const response = await axios.put(`${API_BASE}/dishes/draft/${dishId}`, data)
    return response.data
}

export const publishDish = async (dishId: string): Promise<Dish> => {
    const response = await axios.post(`${API_BASE}/dishes/${dishId}/publish`)
    return response.data
}

export const unpublishDish = async (dishId: string): Promise<Dish> => {
    const response = await axios.post(`${API_BASE}/dishes/${dishId}/unpublish`)
    return response.data
}

export const markDishOutOfStock = async (dishId: string): Promise<void> => {
    await axios.post(`${API_BASE}/dishes/${dishId}/out-of-stock`)
}

export const markDishInStock = async (dishId: string): Promise<void> => {
    await axios.post(`${API_BASE}/dishes/${dishId}/in-stock`)
}