import { Navigate, Outlet } from 'react-router-dom'
import {useAuthContext} from '../../api/auth/AuthContext'

function UserRoute(){
    const {user, loading} = useAuthContext()

    if(loading){
        return <p>Loading...</p>
    }

    /*If we have don't have an authenticated user, replace the current page with root
     *Else, continue to serve content*/
    return user ?
        <Outlet/> :
        <Navigate to="/" replace /> 
}

export default UserRoute