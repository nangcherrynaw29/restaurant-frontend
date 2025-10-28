import { ReactNode, useEffect, useState } from "react";
import SecurityContext from "./SecurityContext";
import Keycloak from "keycloak-js";
import { addAccessTokenToAuthHeader, setAccessTokenGetter } from '../services/auth'; // Import these

interface IWithChildren {
    children: ReactNode;
}

const keycloak = new Keycloak({
    url: import.meta.env.VITE_KC_URL,
    realm: import.meta.env.VITE_KC_REALM,
    clientId: import.meta.env.VITE_KC_CLIENT_ID,
});

export default function SecurityContextProvider({ children }: IWithChildren) {
    const [loggedInUser, setLoggedInUser] = useState<string | undefined>(undefined);
    const [keycloakToken, setKeycloakToken] = useState<string | undefined>(undefined);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        keycloak.init({
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            checkLoginIframe: false
        })
            .then((authenticated) => {
                console.log('Keycloak initialized successfully');
                setLoading(false);
                if (authenticated) {
                    const userEmail = keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.given_name || keycloak.tokenParsed?.email;
                    setLoggedInUser(userEmail);
                    setKeycloakToken(keycloak.token);

                    // 🔥 CRITICAL: Configure axios with the token
                    addAccessTokenToAuthHeader(keycloak.token);

                    // 🔥 ALSO: Set up the token getter for future use
                    setAccessTokenGetter(() => keycloak.token);

                    console.log('🔑 Axios configured with token:', keycloak.token ? 'Yes' : 'No');
                    console.log('🔑 User:', userEmail);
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
            keycloakToken,
            getToken
        }}>
            {children}
        </SecurityContext.Provider>
    );
}