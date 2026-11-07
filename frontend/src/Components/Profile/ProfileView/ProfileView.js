import { useAuthContext } from '../../../api/auth/AuthContext'
import { useState } from 'react'
import './ProfileView.css'

function ProfileView({
            user,
            onUpdateProfile = () => {}, 
            onUpdatePassword = () => {},
            onUpdateAvatar = () => {}
        }){
    
    //fail early
    if (!user) return null


    return(
        //lazy labelling for now
        <div className="profile-view">

            {/** Image Display */}
            <div className="profile-image">
                <div className="image-frame">
                    <div className="image-placeholder">
                        Profile Picture
                    </div>
                </div>
                {/**Update profile image button */}
                <button onClick={onUpdateAvatar} className="submit view-button">
                    Update Avatar
                </button>
            </div>

            {/**Profile information */}
            <div className="profile-view-desc">
                {/**Username */} 
                <div className="profile-username">
                    <p>Username: {user.username}</p>
                </div>
                {/**Unit */}
                <div className="profile-unit">
                    <p>Unit: {user.units}</p>
                </div>
                {/**Theme */}
                <div className="profile-theme">
                    <p>Theme: {user.dark_mode ? 'Dark Mode' : 'Light Mode'}</p>
                </div>
                <div className="profile-actions">
                    {/**Update Profile Information Button */}
                    <button onClick={onUpdateProfile} className="submit view-button">
                        Update Profile Information
                    </button>
                    {/**Update Password Button*/}
                    <button onClick={onUpdatePassword}className="submit view-button">
                        Update Password
                    </button>
                </div>
            </div>
        </div>


    )
}

export default ProfileView