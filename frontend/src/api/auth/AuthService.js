import { callApi } from "../api"

class AuthService{
    //get the current user
    static async getCurrentUser() {
        return callApi('/api/users/me');
    }
    //logout
    static async logout(){
        return callApi("/api/auth/logout", {
            method: "POST"
        })
    }
}

export default AuthService