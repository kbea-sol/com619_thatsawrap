class AuthService{
    //used to avalidate the session
    static async validateSession(){
        try {
            const response = await fetch("/api/auth/validate")

            if(!response.ok){
                return null
            }

            return await response.json()
        }
        catch(err){
            console.error(err)
            return null
        }
    }

    static async logout(){
        try{
            const response = await fetch("/api/auth/logout", {
                method: "POST"
            })

            return response.ok
        }
        catch(err){
            console.error(err)
            return false
        }
    }
}

export default AuthService