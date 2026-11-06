import LoginForm from '../../Components/LoginForm/LoginForm';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login(){
    const navigate = useNavigate()
    //redirect on success
    function handleLoginSuccess(){
        navigate('/')
    }

    return(
        <div className="login-page">
            <h1 className="message" >Welcome back</h1>

            <LoginForm onSuccess={handleLoginSuccess}/>
        </div>
    )
}

export default Login