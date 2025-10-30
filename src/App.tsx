import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SecurityContextProvider from './context/SecurityContextProvider'
import { BasketProvider } from './context/BasketContext'
import LandingPage from './pages/LandingPage'
import RestaurantsPage from './pages/customer/RestaurantsPage'
import CheckoutPage from './pages/customer/CheckoutPage'
import OrderTrackingPage  from './pages/customer/OrderTrackingPage'
import RestaurantOrdersPage from './pages/restaurant/RestaurantOrdersPage'

import RestaurantLiveMenuPage from './pages/customer/RestaurantLiveMenuPage'

import { RouteGuard } from './components/RouteGuard'
import RestaurantDashboardPage from './pages/restaurant/RestaurantDashboardPage'
import DishManagementPage from './pages/restaurant/DishManagementPage'
import CreateDishPage from './pages/restaurant/DishCreationPage'


function App() {
    return (
        <SecurityContextProvider>
            <BasketProvider> 
                <Router>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/restaurants" element={<RestaurantsPage />} />
                        <Route path="/restaurants/:restaurantId/live-menu" element={<RestaurantLiveMenuPage />} />
                        <Route path="/owner/*" element={
                            <RouteGuard>
                                <RestaurantDashboardPage />
                            </RouteGuard>
                        } />
                        // In App.tsx, add these routes:
                        <Route path="/checkout" element={<CheckoutPage />} />
                        // In your App.tsx or routing file
                        <Route path="/order-tracking/:orderId" element={<OrderTrackingPage />} />                        <Route path="/owner/dishes" element={
                            <RouteGuard>
                                <DishManagementPage />
                            </RouteGuard>
                        } />
                        <Route
                            path="/owner/dishes/create"
                            element={
                                <RouteGuard>
                                    <CreateDishPage />
                                </RouteGuard>
                            }
                        />
                        <Route
                            path="/owner/orders"
                            element={
                                <RouteGuard>
                                    <RestaurantOrdersPage />
                                </RouteGuard>
                            }
                        />

                        <Route path="*" element={<div>404 - Page Not Found</div>} />
                    </Routes>
                </Router>
            </BasketProvider>
        </SecurityContextProvider>
    )
}

export default App