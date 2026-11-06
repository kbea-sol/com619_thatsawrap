import RegisterForm from '../../Components/RegisterForm/RegisterForm';
import { useNavigate } from 'react-router-dom';

function Register(){
    const navigate = useNavigate()
    //redirect on success
    function handleRegistrationSuccess(){
        navigate('/')
    }

    return(
        <div className="auth-page">
            <h1 className="auth-error-message">Create Account</h1>

            <RegisterForm onSuccess={handleRegistrationSuccess}/>
        </div>
    )
}

export default Register