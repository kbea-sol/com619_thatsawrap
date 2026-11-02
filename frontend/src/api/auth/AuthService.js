import { callApi } from "../api"

class AuthService{
    //get the current user
    static async getCurrentUser() {
        return callApi('/api/users/me');
    }
    //used to validate the session
    static async validateSession() {
        return callApi('/api/auth/validate');
    }
    //logout
    static async logout(){
        return callApi("/api/auth/logout", {
            method: "POST"
        })
    }
}

export default AuthService