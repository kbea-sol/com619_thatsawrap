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

    return(
        <div className="auth-page">
            <h1 className="auth-message">Create Account</h1>

            <RegisterForm 
              onSuccess={handleRegistrationSuccess}
              onError={handleRegistrationError}
            />

            {error && (
              <p className="auth-error">{error}</p>
            )}
        </div>
    )
}

export default Register