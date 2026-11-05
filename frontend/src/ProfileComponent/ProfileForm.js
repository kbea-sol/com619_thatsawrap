import { useAuthContext } from '../api/auth/AuthContext'

function ProfileForm(){

    const { user } = useAuthContext()
    return(
        user ? (
            <h1>{user.username}</h1>
        ) : (
            <h1>Undefined</h1>
        )
    )
}

export default ProfileForm