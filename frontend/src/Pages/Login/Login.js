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

    return(
        <div className="auth-page">
            <h1 className="auth-message" >Welcome back</h1>

            <LoginForm 
              onSuccess={handleLoginSuccess}
              onError={handleLoginError}
            />

            {error && (
              <p className="auth-error">{error}</p>
            )}
        </div>
    )
}

export default Login