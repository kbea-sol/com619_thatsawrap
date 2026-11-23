import { useState } from 'react'
import './ProfileForm.css'
import ProfileService from '../../../api/profile/ProfileService'
import Validator from '../../../validation/Validator'
import PreferencesService from '../../../api/pref/PreferencesService';
import { usePreferencesContext } from '../../../api/pref/PreferenceContext';

function ProfileForm({
    user,
    darkMode,
    metricUnits,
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
            //retrieve our form
            const formData = new FormData(event.target);

            //and its fields
            const username = formData.get('username');
            const unit = formData.get('units');
            const theme = formData.get('theme');

            const { profileFields, preferenceFields } = getPatchFields(username, unit, theme)

            //perform validation, if there are errors return these to the caller.
            const err = validate(profileFields, preferenceFields);
            if (err !== null) {
                onError(err);
                console.log(err);
                return;
            }

           //update through profile service
            const updatedUser = (Object.keys(profileFields).length > 0) ? 
                                    await ProfileService.updateProfile(profileFields) :
                                    user

            const updatedPreferences = (Object.keys(preferenceFields).length > 0) ?
                                            await PreferencesService.updatePreferences(preferenceFields) :
                                            null

            //log success
            console.log('Profile updated successfully');
            
            //pass new user info back on success
            onSuccess(updatedUser, updatedPreferences);
        } catch (err) {
            console.log(err.message);
            onError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function getPatchFields(username, units, theme) {
        const profileFields = {};
        const preferenceFields = {};

        const newDarkMode = theme === 'dark';

        if (username !== user.username) {
            profileFields.username = username;
        }

        if (units !== (metricUnits ? 'metric' : 'imperial')) {
            preferenceFields.units = units;
        }

        if (newDarkMode !== darkMode) {
            preferenceFields.dark_mode = newDarkMode;
        }

        return { profileFields, preferenceFields };
    }

    return(
        //lazy labelling for now
        <div className="profile-form-layout">

            <form className="profile-form" onSubmit={handleSubmit}>

                <div className="profile-form-fields">
                    <div>
                        <input className="entry-field" type="text" name="username" defaultValue={user.username} placeholder="username"/>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Unit</p> */}
                        <select className="selection-box-select" name="units" defaultValue={metricUnits ? 'metric' : 'imperial'}>
                            <option value="metric">Metric</option>
                            <option value="imperial">Imperial</option>
                        </select>
                        <span className="selection-box-arrow">▼</span>
                    </div>
                    <div className="selection-box-wrapper">
                        {/* <p>Theme</p> */}
                        <select className="selection-box-select" name="theme" defaultValue={darkMode ? 'dark' : 'light'}>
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

function validate(profileFields, preferenceFields) {

    // Nothing to update
    if (Object.keys(profileFields).length === 0
            && Object.keys(preferenceFields).length === 0) 
    {
        return 'No changes have been made.';
    }

    // Username validation
    if ('username' in profileFields) {
        const username = profileFields.username

        // Consider whether there is a max length
        const err = Validator.validateUsername(username)
        if (err) return err
    }

    // Units validation
    if ('units' in preferenceFields) {
        const units = preferenceFields.units

        const err = Validator.validateUnits(units)
        if (err) return err
    }

    // Theme validation
    if ('dark_mode' in preferenceFields) {
        const theme = preferenceFields.dark_mode

        const err = Validator.validateTheme(theme)
        if (err) return err
    }

    return null;
}

export default ProfileForm