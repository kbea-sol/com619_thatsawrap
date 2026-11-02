import Validator from '../validation/Validator'


// Placeholder login form component
function LoginForm() {

    function handleSubmit(event){
        event.preventDefault();

        const formData = new FormData(event.target)

        const username = formData.get("username")
        const password = formData.get("password")

        //perform validation, if there are errors return these to the caller.
        const err = validate(username, password)
        if(err != null){
            console.log(err)
            return
        }
       //else, perform backend work
        console.log("Login accepted")
    }

    function validate(username, password){
        const retUser = Validator.validateUsername(username)
        if(retUser != null){
            return retUser
        }

        const retPass = Validator.validatePassword(password)
        if(retPass != null){
            return retPass
        }
        return null
    }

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

                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default LoginForm