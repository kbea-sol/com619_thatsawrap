import { useAuthContext } from '../../../api/auth/AuthContext'
import { useState } from 'react'
import './ProfileForm.css'
import ProfileService from '../../../api/profile/ProfileService'
import Validator from '../../../validation/Validator'

function ProfileForm({
    user,
    onSuccess = () => {},
    onCancel = () => {},
    onAttempt = () => {},
    onError = () => {}
}){
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event){
        //stop the browser taking control. Handle the form from here.
        event.preventDefault();

        //let caller know an attempt has started
        onAttempt()

        //and disable the update button
        setLoading(true);
        try {
            //retrieve our form
            const formData = new FormData(event.target);

            //and its fields
            const username = formData.get('username');
            const unit = formData.get('units');
            const theme = formData.get('theme');

            const patchFields = getPatchFields(username, unit, theme)

            //perform validation, if there are errors return these to the caller.
            const err = validate(patchFields);
            if (err !== null) {
                onError(err);
                console.log(err);
                return;
            }

           //update through profile service
           const updatedUser = await ProfileService.updateProfile(patchFields)

            //log success
            console.log('Profile updated successfully');
            
            //pass new user info back on success
            onSuccess(updatedUser);
        } catch (err) {
            console.log(err.message);
            onError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function getPatchFields(username, units, theme) {
        const patchFields = {};

        //AND operation
        const darkMode = theme === 'dark';

        if (username !== user.username) {
            patchFields.username = username;
        }

        if (units !== user.units) {
            patchFields.units = units;
        }

        if (darkMode !== user.dark_mode) {
            patchFields.dark_mode = darkMode;
        }

        return patchFields;
    }

    function validate(patchFields) {

        // Nothing to update
        if (Object.keys(patchFields).length === 0) {
            return 'No changes have been made.';
        }

        // Username validation
        if ('username' in patchFields) {
            const username = patchFields.username

            // Consider whether there is a max length
            const err = Validator.validateUsername(username)
            if (err) return err
        }

        // Units validation
        if ('units' in patchFields) {
            const units = patchFields.units

            const err = Validator.validateUnits(units)
            if (err) return err
        }

        // Theme validation
        if ('dark_mode' in patchFields) {
            const theme = patchFields.dark_mode

            const err = Validator.validateTheme(theme)
            if (err) return err
        }

        return null;
    }

    return(
        //lazy labelling for now
        <div className="profile-form-layout">

            <form className="profile-form" onSubmit={handleSubmit}>

                <div>
                    <div>
                        <input className="entry-field" type="text" name="username" defaultValue={user.username} placeholder="username"/>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Unit</p> */}
                        <select className="selection-box-select" name="units" defaultValue={user.units}>
                            <option value="metric">Metric</option>
                            <option value="imperial">Imperial</option>
                        </select>
                        <span className="selection-box-arrow">▼</span>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Theme</p> */}
                        <select className="selection-box-select" name="theme" defaultValue={user.dark_mode ? "dark" : "light"}>
                            <option value="light">Light Mode</option>
                            <option value="dark">Dark Mode</option>
                        </select>
                        <span className="selection-box-arrow">▼</span>
                    </div>
                </div>
                <div className="profile-actions">
                    <button className="submit" type="submit" disabled={loading}>Update Details</button>
                    <button className="submit" type="button" onClick={onCancel}>Cancel</button>
                </div>
            </form>
        </div>


    )
}

export default ProfileForm