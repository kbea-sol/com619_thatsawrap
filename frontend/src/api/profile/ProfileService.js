
import { callApi } from '../api';

// Handles profile-related API requests
class ProfileService {

    // Update general profile information
    static async updateProfile(profileData) {
        return callApi('/api/users/me', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(profileData),
        });
    }

    // Update user password
    static async updatePassword(passwordData) {
        return callApi('/api/users/me/password', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(passwordData),
        });
    }

    //Update Avatar
    //...
}

export default ProfileService;
