import { callApi } from '../api';

class PreferencesService {
    // Retrieve the authenticated user's preferences
    static async getPreferences() {
        return callApi('/api/users/preferences');
    }

    // Update the authenticated user's preferences
    static async updatePreferences(preferences) {
        return callApi('/api/users/preferences', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(preferences)
        });
    }
}

export default PreferencesService;