import Validator from '../validation/Validator'
import { useState } from 'react'
import { useAuthContext } from '../api/auth/AuthContext';
import "./RegisterForm.css"
import PropTypes from 'prop-types';

RegisterForm.PropTypes={
    onSuccess: PropTypes.func.isRequired
}

//registration form
function RegisterForm({onSuccess = () => {}}) {
    // https://react.dev/learn/managing-state
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const { register } = useAuthContext()

    async function handleSubmit(event){
        //stop the browser taking control. Handle the form from here.
        event.preventDefault();
        //cleanup any previous error messages
        setError(null)
        //and disable the register button
        setLoading(true)
        try{
            //retrieve our form
            const formData = new FormData(event.target)

            //and its fields
            const username = formData.get("username")
            const password = formData.get("password")
            const confirm_pass = formData.get("confirm_password")

            //perform validation, if there are errors return these to the caller.
            const err = validate(username, password, confirm_pass)
            if(err !== null){
                setError(err)
                console.log(err)
                return
            }
            
            //allow useAuth to handle it. This will propagate errors back to us
            await register(username, password)

            //log success
            console.log("Login accepted")
            onSuccess()
        }
        catch(err){
            console.log(err.message)
            setError(err.message)
        }
        finally{
            setLoading(false)
        }

    }

    //what we display when invoked
    return (
        <div className="register-form">
            <form onSubmit={handleSubmit}>
                <div>
                    <input className="entry-field" type="text" name="username" placeholder="Enter your username"/>
                </div>

                <div>
                    <input className="entry-field" type="password" name="password" placeholder="Enter your password"/>                
                </div>

                <div>
                    <input className="entry-field" type="password" name="confirm_password" placeholder="Confirm Password"/>
                </div>

                {/*Disable while a registration request is being processed*/}
                <button className="submit" type="submit" disabled={loading}>Sign Up</button>

                {/* Conditionally displayed.*/}
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
}

function validate(username, password, confirm_password){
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

    //validate password matches confirm
    const retMatch = Validator.validateMatch(password, confirm_password)
    if(retMatch != null){
        return retMatch
    }

    return null
}

export default RegisterForm