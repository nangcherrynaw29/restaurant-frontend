import {ReactNode, useContext, useEffect} from 'react'
import SecurityContext from '../context/SecurityContext.ts'

export interface RouteGuardProps {
    children: ReactNode
}

export function RouteGuard({children}: RouteGuardProps) {
    const {isAuthenticated, login} = useContext(SecurityContext)

    useEffect(() => {
        // If not authenticated, trigger login
        if (!isAuthenticated()) {
            console.log('Not authenticated, redirecting to login...')
            login()
        }
    }, [isAuthenticated, login])

    if (isAuthenticated()) {
        return <>{children}</> // Show protected content
    } else {
        // Show loading while redirecting to Keycloak
        return (
            <div style={{
                padding: '20px',
                textAlign: 'center'
            }}>
                <p>Redirecting to login...</p>
            </div>
        )
    }
}