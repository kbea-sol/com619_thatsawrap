import LoginForm from '../../Components/LoginForm/LoginForm';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Login(){
    const navigate = useNavigate()
    const [error, setError] = useState(null);

    //redirect on success
    function handleLoginSuccess(){
        navigate('/')
    }

    function handleLoginError(message){
        setError(message)
    }

    function handleLoginAttempt(){
        setError(null)
    }

    return(
        <div className="auth-page">
            <h1 className="auth-message" >Welcome back</h1>

            <LoginForm 
              onSuccess={handleLoginSuccess}
              onError={handleLoginError}
              onAttempt={handleLoginAttempt}
            />

            <p className="auth-error">
                {/* reserve space */}
                {error || '\u00A0'}
            </p>
        </div>
    )
}

export default Login