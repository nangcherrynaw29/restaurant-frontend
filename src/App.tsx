import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SecurityContextProvider from './context/SecurityContextProvider'
import LandingPage from './pages/LandingPage'
import RestaurantsPage from './pages/customer/RestaurantsPage'
import { RouteGuard } from './components/RouteGuard'
import OwnerOnboarding from '../src/pages/owner/components/OwnerOnboarding' // Import our new component


function App() {
    return (
        <SecurityContextProvider>  {/* Wraps entire app with authentication*/}
            <Router> {/* Enables navigation between pages */}
                <Routes> {/* Defines all possible routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/restaurants" element={<RestaurantsPage />} />
                    <Route path="/owner/*" element={
                        <RouteGuard>  {/* Protects this route */}
                            <OwnerOnboarding />  {/* This handles the restaurant check */}
                        </RouteGuard>
                    } />
                    <Route path="*" element={<div>404 - Page Not Found</div>} />
                </Routes>
            </Router>
        </SecurityContextProvider>
    )
}

export default App