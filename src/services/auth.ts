import axios from 'axios'

export function addAccessTokenToAuthHeader(token: string | undefined) {
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    else {
        removeAccessTokenFromAuthHeader()
    }
}

export function removeAccessTokenFromAuthHeader() {
    delete axios.defaults.headers.common['Authorization']
}

export let getAccessToken: () => string | null = () => null; // set at runtime
export function setAccessTokenGetter(fn: () => string | null) { getAccessToken = fn; }