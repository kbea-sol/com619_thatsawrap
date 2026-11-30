import { createContext, useContext } from 'react';
import usePreferences from './usePreferences';

//initialise the context
const PreferencesContext = createContext(null);

//wrap children with preferences provider context
export function PreferencesProvider({ children }) {
    //create preferences state once at app launch.
    const preferences = usePreferences();

    //make preferences available to child components
    return (
        <PreferencesContext.Provider value={preferences}>
            {children}
        </PreferencesContext.Provider>
    );
}

//use this for accessing preferences context
export function usePreferencesContext() {
    const context = useContext(PreferencesContext);

    if (context === null) {
        throw new Error('Attempted to use context outside of PreferencesProvider');
    }

    return context;
}