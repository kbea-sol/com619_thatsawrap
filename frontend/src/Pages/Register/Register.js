import RegisterForm from '../../Components/RegisterForm/RegisterForm';
import { useNavigate } from 'react-router-dom';
import './Register.css';

function Register(){
    const navigate = useNavigate()
    //redirect on success
    function handleRegistrationSuccess(){
        navigate('/')
    }

    return(
        <div className="register-page">
            <h1 className="message">Create Account</h1>

            <RegisterForm onSuccess={handleRegistrationSuccess}/>
        </div>
    )
}

export default Register