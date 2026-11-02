import { useState, useEffect } from 'react'
import AuthService from './AuthService'

export default function useAuth(){
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        AuthService.getCurrentUser()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    async function logout(){
        await AuthService.logout()
        setUser(null)
    }

    return { user, setUser, loading, logout };
}