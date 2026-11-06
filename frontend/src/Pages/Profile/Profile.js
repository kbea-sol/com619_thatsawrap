
import ProfileForm from '../../Components/ProfileForm/ProfileForm'
import ProfileView from '../../Components/ProfileView/ProfileView'
import './Profile.css'
import { useAuthContext } from '../../api/auth/AuthContext';
import { useState } from 'react'

function Profile(){
    const { user, loading } = useAuthContext()

    //Handle context switches
    const [activeSection, setActiveSection] = useState('view')

    if (loading) {
        return <p>Loading...</p>
    }

    if (!user) {
        return <p>Unable to load profile</p>
    }

    return(
        <div className="auth-page profile-page">
            <h1>My Profile</h1>
            {/**Display while active section is view */}
            {activeSection === 'view' && (<ProfileView 
                user={user}
                onUpdateProfile={() => setActiveSection('profile')}
                onUpdatePassword={() => setActiveSection('password')}
                onUpdateAvatar={() => setActiveSection('avatar')}
            />
            )}
            {/**Display while active section is update profile */}
            {activeSection === 'profile' && (
                <ProfileForm user={user} />
            )}
            {/**Display while active section is update password */}
            {activeSection === 'password' && (
                <p>Password form</p>
            )}
            {/**Display while active section is update avatar */}
            {activeSection === 'avatar' && (
                <p>Avatar form</p>
            )}
        </div>
    )
}

export default Profile