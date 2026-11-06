import LoginForm from '../../Components/LoginForm/LoginForm';
import { useNavigate } from 'react-router-dom';

function Login(){
    const navigate = useNavigate()
    //redirect on success
    function handleLoginSuccess(){
        navigate('/')
    }

    return(
        <div className="auth-page">
            <h1 className="auth-error-message" >Welcome back</h1>

            <LoginForm onSuccess={handleLoginSuccess}/>
        </div>
    )
}

export default Login