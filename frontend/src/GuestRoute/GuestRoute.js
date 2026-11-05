import { Navigate, Outlet } from 'react-router-dom'
import {useAuthContext} from '../api/auth/AuthContext'

function GuestRoute(){
    const {user, loading} = useAuthContext()

    if(loading){
        return <p>Loading...</p>
    }

    return user ?
        <Navigate to="/" replace /> :
        <Outlet/>

}

export default GuestRoute