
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

    // Retrieve user avatar
    static async getAvatar(userId) {
        return callApi(`/api/users/${userId}/avatar`, {
            responseType: 'blob'
        });
    }

    // Update user avatar
    static async updateAvatar(image) {
        const formData = new FormData();
        formData.append('pfp_blob', image);

        return callApi('/api/users/me/avatar', {
            method: 'POST',
            body: formData
        });
    }
}

export default ProfileService;
