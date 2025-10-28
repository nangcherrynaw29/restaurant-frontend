import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SecurityContextProvider from './context/SecurityContextProvider'
import LandingPage from './pages/LandingPage'
import RestaurantsPage from './pages/customer/RestaurantsPage'
import { RouteGuard } from './components/RouteGuard'
import RestaurantDashboardPage from './pages/restaurant/RestaurantDashboardPage'
import RestaurantLiveMenuPage from './pages/customer/RestaurantLiveMenuPage' 


import DishManagementPage from './pages/restaurant/DishManagementPage'
import CreateDishPage from './pages/restaurant/DishCreationPage'
function App() 
{
    return (
        <SecurityContextProvider>  {/* Wraps entire app with authentication*/}
            <Router> {/* Enables navigation between pages */}
                <Routes> {/* Defines all possible routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/restaurants" element={<RestaurantsPage />} />
                    <Route path="/restaurants/:restaurantId/live-menu" element={<RestaurantLiveMenuPage />} />

                    <Route path="/owner/*" element={
                        <RouteGuard>  {/* Protects this route */}
                            <RestaurantDashboardPage />  {/* This handles the restaurant check */}
                        </RouteGuard>
                    } />
                    <Route path="/owner/dishes" element={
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

                    <Route path="*" element={<div>404 - Page Not Found</div>} />
                </Routes>
            </Router>
        </SecurityContextProvider>
    )
}

export default App