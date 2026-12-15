import { useState, useEffect, useRef } from 'react';
import { useAuthContext } from '../auth/AuthContext';
import PreferencesService from './PreferencesService';

//NOTE: See 'PreferencesContext.js'

export default function usePreferences() {
    //auth context, used for user pathway
    const { user, loading: authLoading } = useAuthContext();

    //loading flag
    const [preferencesLoading, setPreferencesLoading] = useState(true)
    //ref copy of the loading flag, updates straight away unlike state
    const preferencesLoadingRef = useRef(true)

    //default values
    const [darkMode, setDarkMode] = useState(false);
    const [metricUnits, setMetricUnits] = useState(true);

    //load user preferences
    async function loadUserPreferences() {
        try{
            const preferences = await PreferencesService.getPreferences();

            setDarkMode(preferences.dark_mode ?? false);
            setMetricUnits(preferences.units !== 'imperial');
        }
        catch(err){
            console.error("Failed to load user preferences: ", err)
        }
    }

    //load guest preferences
    function loadGuestPreferences() {
        setDarkMode(localStorage.getItem('darkMode') === 'true');
        setMetricUnits(localStorage.getItem('metricUnits') !== 'false');
    }

    //now, check which mode to use
    useEffect(() => {
        //do not proceed until we know if we have a valid user
        if (authLoading) return

        async function loadPreferences(){
            //set loading flag
            preferencesLoadingRef.current = true
            setPreferencesLoading(true)

            //if user, load from database
            if (user) {
                await loadUserPreferences()
            }
            //if guest, load from localStorage
            else {
                loadGuestPreferences()
            }

            //unset loading flag
            preferencesLoadingRef.current = false
            setPreferencesLoading(false)
        }

        loadPreferences()

    }, [user, authLoading]);

    //apply theme
    useEffect(() => {
        document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    }, [darkMode]);

    //update preferences
    useEffect(() => {
        //do not save until preferences have loaded
        //use the ref so this works even in the same render that loading starts
        if (preferencesLoadingRef.current) return;

        const preferences = {
            dark_mode: darkMode,
            units: metricUnits ? 'metric' : 'imperial'
        };

        async function savePreferences(){
            if (user) {
                try{
                    await updateUserPreferences(preferences);
                }
                catch(err){
                    console.error("Failed to update user preferences: ", err)
                }
            } else {
                updateGuestPreferences({
                    darkMode,
                    metricUnits
                });
            }
        }

        savePreferences()

    }, [darkMode, metricUnits, preferencesLoading, user]);

    // Update preferences in React context
    function updatePreferences(preferences) {
        if (!preferences) return;

        setDarkMode(preferences.dark_mode);
        setMetricUnits(preferences.units === 'metric');
    }

    return {
        darkMode,
        setDarkMode,
        metricUnits,
        setMetricUnits,
        updatePreferences
    };
}

//update user preferences
async function updateUserPreferences(preferences) {
    await PreferencesService.updatePreferences(preferences);
}

//update guest preferences
function updateGuestPreferences(preferences) {
    if (typeof preferences.darkMode === 'boolean') {
        localStorage.setItem('darkMode', preferences.darkMode);
    }

    if (typeof preferences.metricUnits === 'boolean') {
        localStorage.setItem('metricUnits', preferences.metricUnits);
    }
}