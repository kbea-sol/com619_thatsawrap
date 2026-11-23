import { useState, useEffect } from 'react';

//NOTE: See 'PreferencesContext.js'

export default function usePreferences() {
    const [darkMode, setDarkMode] = useState(
        () => localStorage.getItem('darkMode') === 'true'
    );

    const [metricUnits, setMetricUnits] = useState(
        () => localStorage.getItem('metricUnits') !== 'false'
    );

    //Apply dark mode
    useEffect(() => {
        document.documentElement.setAttribute(
            'data-theme',
            darkMode ? 'dark' : 'light'
        );

        localStorage.setItem('darkMode', darkMode);
    }, [darkMode]);

    //Persist unit preference
    useEffect(() => {
        localStorage.setItem('metricUnits', metricUnits);
    }, [metricUnits]);

    return {
        darkMode,
        setDarkMode,
        metricUnits,
        setMetricUnits
    };
}