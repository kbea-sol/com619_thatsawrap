
import ProfileForm from '../../Components/Profile/ProfileForm/ProfileForm'
import PasswordForm from '../../Components/Profile/PasswordForm/PasswordForm'
import ProfileView from '../../Components/Profile/ProfileView/ProfileView'
import AvatarForm from '../../Components/Profile/AvatarForm/AvatarForm'
import './Profile.css'
import { useAuthContext } from '../../api/auth/AuthContext';
import { usePreferencesContext } from '../../api/pref/PreferenceContext';
import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function Profile(){
    const { user, loading, updateUser } = useAuthContext()
    const { darkMode, metricUnits, updatePreferences } = usePreferencesContext();
    
    const [error, setError] = useState(null);
    const location = useLocation()

    // Reset profile page whenever the route changes
    // E.g. clicking 'My Profile' while in a form will reset to the default view.
    useEffect(() => {
        setActiveSection('view')
        setError(null)
    }, [location.key])

    //Handle context switches
    const [activeSection, setActiveSection] = useState('view')

    if (loading) {
        return <p>Loading...</p>
    }

    if (!user) {
        return <p>Unable to load profile</p>
    }

    function handleAvatarUpdated(){
        setActiveSection('view')
        clearError()
    }

    //update auth context and preferences context, set active view and clear any errors
    function handleUpdatedUser(updatedUser, updatedPreferences){
        updateUser(updatedUser)
        updatePreferences(updatedPreferences)
        setActiveSection('view')
        clearError()
    }

    function handlePasswordUpdated(){
        setActiveSection('view')
        clearError()
    }

    function handleCancel(){
        setActiveSection('view')
        clearError()
    }

    function handleError(msg){
        setError(msg)
    }

    function clearError(){
        setError(null)
    }

    return(
        <div className="auth-page profile-page">
            <h1>My Profile</h1>
            <div className="profile-content">
                {/**Display while active section is view */}
                {activeSection === 'view' && (
                    <ProfileView 
                        user={user}
                        darkMode={darkMode}
                        metricUnits={metricUnits}
                        onUpdateProfile={() => setActiveSection('profile')}
                        onUpdatePassword={() => setActiveSection('password')}
                        onUpdateAvatar={() => setActiveSection('avatar')}
                    />
                )}
                {/**Display while active section is update profile */}
                {activeSection === 'profile' && (
                    <ProfileForm 
                        user={user}
                        darkMode={darkMode}
                        metricUnits={metricUnits}
                        onSuccess={handleUpdatedUser}
                        onCancel={handleCancel}
                        onAttempt={clearError}
                        onError={handleError}
                    />
                )}
                {/**Display while active section is update password */}
                {activeSection === 'password' && (
                    <PasswordForm 
                        onSuccess={handlePasswordUpdated}
                        onCancel={handleCancel}
                        onAttempt={clearError}
                        onError={handleError}
                    />
                )}
                {/**Display while active section is update avatar */}
                {activeSection === 'avatar' && (
                    <AvatarForm
                        user={user}
                        onSuccess={handleAvatarUpdated}
                        onCancel={handleCancel}
                        onError={handleError}
                        onAttempt={clearError}
                    />
                )}
            </div>

            <p className="auth-error">
                {/* reserve space */}
                {error || '\u00A0'}
            </p>
        </div>
    )
}

export default Profile