import RegisterForm from '../../Components/RegisterForm/RegisterForm';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Register(){
    const navigate = useNavigate()
    const [error, setError] = useState(null);
    
    //redirect on success
    function handleRegistrationSuccess(){
        navigate('/')
    }

    function handleRegistrationError(message){
        setError(message)
    }

    function handleRegistrationAttempt(){
        setError(null)
    }

    return(
        <div className="auth-page">
            <h1 className="auth-message">Create Account</h1>

            <RegisterForm 
              onSuccess={handleRegistrationSuccess}
              onError={handleRegistrationError}
              onAttempt={handleRegistrationAttempt}
            />

            <p className="auth-error">
                {/* reserve space */}
                {error || '\u00A0'}
            </p>
        </div>
    )
}

export default Register