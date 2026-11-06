import { useAuthContext } from '../../api/auth/AuthContext'
import { useState } from 'react'
import './ProfileForm.css'

function ProfileForm(){

    const { user, loading } = useAuthContext()
    const {error, setError} = useState(null)


    async function handleSubmit(event){
        return
    }


    return(
        // user ? (
        //     <h1>{user.username}</h1>
        // ) : (
        //     <h1>Undefined</h1>
        // )
        
        //lazy labelling for now
        <div className="profile-form-layout">
            
            <div className="profile-image">
                <div className="image-frame">
                    <div className="image-placeholder">
                        Profile Picture
                    </div>
                </div>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>

                <div>
                    <div>
                        <input className="entry-field" type="text" name="username" placeholder="Username"/>
                    </div>
                    <div>
                        <input className="entry-field" type="password" name="password" autoComplete="current-password" placeholder="Password"/>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Unit</p> */}
                        <select className="selection-box-select">
                            <option value="Metric">Metric</option>
                            <option value="Imperial">Imperial</option>
                        </select>
                        <span className="selection-box-arrow">▼</span>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Theme</p> */}
                        <select className="selection-box-select">
                            <option value="Light">Light Mode</option>
                            <option value="Dark">Dark Mode</option>
                        </select>
                        <span className="selection-box-arrow">▼</span>
                    </div>
                </div>


                <button className="submit" type="submit" disabled={loading}>Update Details</button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>


    )
}

export default ProfileForm