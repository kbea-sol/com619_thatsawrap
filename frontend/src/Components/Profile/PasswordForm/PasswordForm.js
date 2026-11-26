import { useState } from 'react'
import './PasswordForm.css'
import ProfileService from '../../../api/profile/ProfileService'
import Validator from '../../../validation/Validator'

function PasswordForm({
    onSuccess = () => {},
    onCancel = () => {},
    onAttempt = () => {},
    onError = () => {}
}){
    const [loading, setLoading] = useState(false);


    async function handleSubmit(event){
        //stop the browser taking control. Handle the form from here.
        event.preventDefault();

        if(loading) return

        //let caller know an attempt has started
        onAttempt()

        //and disable the update button
        setLoading(true);

        try {
            const formData = new FormData(event.target);

            const current_password = formData.get('current-password');
            const password = formData.get('new-password');
            const confirm_password = formData.get('confirm-password');

            const err = validate(current_password, password, confirm_password);

            if (err !== null) {
                onError(err);
                return;
            }

            await ProfileService.updatePassword({
                current_password,
                new_password: password
            });

            console.log('Password updated successfully');

            onSuccess();

        } catch (err) {
            console.error(err.message);
            onError(err.message);

        } finally {
            setLoading(false);
        }
    }

    return(
        //lazy labelling for now
        <div className="profile-form-layout">

            <form className="profile-form" onSubmit={handleSubmit}>

                <div className="profile-form-fields">
                    <div>
                        <input className="entry-field" type="password" name="current-password" placeholder="Current Password"/>
                    </div>
                    <div>
                        <input className="entry-field" type="password" name="new-password" placeholder="New Password"/>
                    </div>
                    <div>
                        <input className="entry-field" type="password" name="confirm-password" placeholder="Confirm Password"/>
                    </div>
                </div>
                <div className="profile-actions">
                    <button className="submit" type="submit" disabled={loading}>Update Password</button>
                    <button className="submit" type="button" onClick={onCancel}>Cancel</button>
                </div>
            </form>
        </div>


    )
}

function validate(current_password, password, confirm_password) {

    if(!current_password){
        return "Current password is required"
    }

    if(current_password === password){
        return "New password matches existing password"
    }

    const matchErr = Validator.validateMatch(password, confirm_password)
    if(matchErr) return matchErr

    const passErr = Validator.validatePassword(password)
    if(passErr) return passErr

    return null
}

export default PasswordForm