import RegisterForm from '../RegisterComponent/RegisterForm'
import {useNavigate} from 'react-router-dom'
import "./Register.css"

function Register(){
    const navigate = useNavigate()

    function handleRegistrationSuccess(){
        navigate('/')
    }

    return(
        <div className="Register-page">
            <h1 className="message">Create Account</h1>

            <RegisterForm onSuccess={handleRegistrationSuccess}/>
        </div>
    )
}

export default Register