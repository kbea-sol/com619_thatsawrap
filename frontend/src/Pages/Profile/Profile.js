
import ProfileForm from '../../Components/ProfileForm/ProfileForm'
import './Profile.css'

function Profile(){
    return(
        <div className="auth-page profile-page">
            <h1>My Profile</h1>
            <ProfileForm/>
        </div>
    )
}

export default Profile