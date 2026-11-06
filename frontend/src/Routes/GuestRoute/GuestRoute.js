import { Navigate, Outlet } from 'react-router-dom'
import {useAuthContext} from '../../api/auth/AuthContext'

function GuestRoute(){
    const {user, loading} = useAuthContext()

    if(loading){
        return <p>Loading...</p>
    }

    /*If we have an authenticated user, replace the current page with root
     *Else, continue to serve content*/
    return user ?
        <Navigate to="/" replace /> :
        <Outlet/>

}

export default GuestRoute