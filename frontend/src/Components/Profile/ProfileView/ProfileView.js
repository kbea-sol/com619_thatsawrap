import './ProfileView.css'
import ProfileService from '../../../api/profile/ProfileService'
import {useEffect, useState} from 'react'

function ProfileView({
            user,
            darkMode,
            metricUnits,
            onUpdateProfile = () => {}, 
            onUpdatePassword = () => {},
            onUpdateAvatar = () => {}
        }){
    
    //store avatar information
    const [avatar, setAvatar] = useState(null);
    const [avatarLoading, setAvatarLoading] = useState(true);
    
    //attempt to load user's avatar from profile service
    useEffect(() => {
        //fail early
        if (!user) return;

        let previewUrl;

        async function loadAvatar() {
            //start loading state
            setAvatarLoading(true)

            try {
                const image = await ProfileService.getAvatar(user.user_id);

                previewUrl = URL.createObjectURL(image);
                setAvatar(previewUrl);
            } catch(err) {
                console.log(`Exception: ${err}`)
                setAvatar(null);
            }
            finally{
                //finalise loading
                setAvatarLoading(false)
            }
        }

        loadAvatar();

        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [user?.user_id]);
    
    //fail early. Must be called after use effect.
    if (!user) return null

    //setup avatar
    let avatarContent;

    if (avatarLoading) {
        avatarContent = <div>Loading...</div>;
    } else if (avatar) {
        avatarContent = (
            <img
                alt="Profile"
                src={avatar}
                className="profile-avatar"
            />
        );
    } else {
        avatarContent = <div>Profile Picture</div>;
    }

    return(
        //lazy labelling for now
        <div className="profile-view">

            {/** Image Display */}
            <div className="profile-image">
                <div className="image-frame">
                    <div className="image-placeholder">
                        {avatarContent}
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
                    <p>Unit: {metricUnits ? "Metric" : "Imperial"}</p>
                </div>
                {/**Theme */}
                <div className="profile-theme">
                    <p>Theme: {darkMode ? 'Dark Mode' : 'Light Mode'}</p>
                </div>
                <div className="profile-actions">
                    {/**Update Profile Information Button */}
                    <button onClick={onUpdateProfile} className="submit view-button">
                        Update Profile Information
                    </button>
                    {/**Update Password Button*/}
                    <button onClick={onUpdatePassword} className="submit view-button">
                        Update Password
                    </button>
                </div>
            </div>
        </div>


    )
}

export default ProfileView