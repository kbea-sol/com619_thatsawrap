import { callApi } from '../api/api';
import { useAuthContext } from '../api/auth/AuthContext';
import AuthService from '../api/auth/AuthService'
import Validator from '../validation/Validator'
import { useState } from 'react'

// Placeholder login form component
function LoginForm({onLogin}) {
    // https://react.dev/learn/managing-state
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const { login } = useAuthContext()

    async function handleSubmit(event){
        //stop the browser taking control. Handle the form from here.
        event.preventDefault();
        //cleanup any previous error messages
        setError(null)
        //and disable the login button
        setLoading(true)
        try{
            //retrieve our form
            const formData = new FormData(event.target)

            //and its fields
            const username = formData.get("username")
            const password = formData.get("password")

            //perform validation, if there are errors return these to the caller.
            const err = validate(username, password)
            if(err !== null){
                setError(err)
                console.log(err)
                return
            }
            
            //allow useAuth to handle it. This will propagate errors back to us
            await login(username, password)

            //log success
            console.log("Login accepted")
        }
        catch(err){
            console.log(err.message)
            setError(err.message)
        }
        finally{
            setLoading(false)
        }

    }

    function validate(username, password){
        //validate the username, returning an error message if applicable
        const retUser = Validator.validateUsername(username)
        if(retUser != null){
            return retUser
        }

        //validate the password, returning an error message if applicable
        const retPass = Validator.validatePassword(password)
        if(retPass != null){
            return retPass
        }
        return null
    }

    //what we display when invoked
    return (
        <div className="login-form">
            <h1>Test</h1>


            <form onSubmit={handleSubmit}>
                <div>
                    <label>Username</label>
                    <input type="text" name="username" placeholder="Enter your username"/>
                </div>

                <div>
                    <label>Password</label>
                    <input type="password" name="password" placeholder="Enter your password"/>                
                </div>

                {/*Disable while a login request is being processed*/}
                <button type="submit" disabled={loading}>Login</button>

                {/* Conditionally displayed.*/}
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

export default LoginForm