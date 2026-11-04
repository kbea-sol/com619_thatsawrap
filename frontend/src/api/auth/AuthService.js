import { callApi } from "../api"

//NOTE: See 'AuthContext.js'

class AuthService{
    //get the current user
    static async getCurrentUser() {
        return callApi('/api/users/me');
    }

    //login
    static async login(username, password) {
        return callApi('/api/auth/login', {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                username,
                password
            })
        });
    }
    
    //logout
    static async logout(){
        return callApi("/api/auth/logout", {
            method: "POST"
        })
    }

    //register
    static async register(username, password){
        return callApi("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                username,
                password
            })
        })
    }
}

export default AuthService