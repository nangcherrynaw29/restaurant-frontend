import { ReactNode, useEffect, useState } from "react";
import SecurityContext from "./SecurityContext";
import Keycloak from "keycloak-js";

interface IWithChildren {
    children: ReactNode;
}

// Debug the environment variables
console.log('=== KEYCLOAK CONFIG DEBUG ===');
console.log('VITE_KC_URL:', import.meta.env.VITE_KC_URL);
console.log('VITE_KC_REALM:', import.meta.env.VITE_KC_REALM);
console.log('VITE_KC_CLIENT_ID:', import.meta.env.VITE_KC_CLIENT_ID);
console.log('VITE_REACT_APP_URL:', import.meta.env.VITE_REACT_APP_URL);

const keycloak = new Keycloak({
    url: import.meta.env.VITE_KC_URL,
    realm: import.meta.env.VITE_KC_REALM,
    clientId: import.meta.env.VITE_KC_CLIENT_ID,
});

// Log the actual Keycloak instance
console.log('Keycloak instance clientId:', keycloak.clientId);
console.log('Keycloak instance realm:', keycloak.realm);
console.log('============================');


export default function SecurityContextProvider({ children }: IWithChildren) {
    const [loggedInUser, setLoggedInUser] = useState<string | undefined>(undefined);
    const [keycloakToken, setKeycloakToken] = useState<string | undefined>(undefined); // Add this
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('Starting Keycloak initialization with client:', keycloak.clientId);

        keycloak.init({
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            checkLoginIframe: false
        })
            .then((authenticated) => {
                console.log('Keycloak initialized successfully with client:', keycloak.clientId);
                console.log('Authenticated:', authenticated);
                setLoading(false);
                if (authenticated) {
                    setLoggedInUser(keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.given_name || keycloak.tokenParsed?.email);
                    setKeycloakToken(keycloak.token); // Store the token here
                    console.log('🔑 Token stored:', keycloak.token ? 'Yes' : 'No');
                }
            })
            .catch((error) => {
                console.error('Keycloak initialization failed:', error);
                setLoading(false);
            });
    }, []);

    const login = () => {
        keycloak.login({
            redirectUri: window.location.origin + '/owner'
        });
    };

    const logout = () => {
        keycloak.logout({
            redirectUri: window.location.origin
        });
    };

    const isAuthenticated = () => {
        return !!keycloak.authenticated;
    };

    // Add function to get fresh token
    const getToken = () => {
        return keycloak.token;
    };

    if (loading) {
        return <div>Loading authentication...</div>;
    }

    return (
        <SecurityContext.Provider value={{
            isAuthenticated,
            loggedInUser,
            login,
            logout,
            keycloakToken, // Provide the stored token
            getToken // Provide function to get fresh token
        }}>
            {children}
        </SecurityContext.Provider>
    );
}