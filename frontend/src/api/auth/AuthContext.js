import {createContext, useContext} from 'react'
import useAuth from './useAuth'
import PropTypes from 'prop-types';

//https://react.dev/reference/react/useContext

/*
NOTE: For all usages of auth context, we should use useAuthContext, 
rather than create a new instance of useAuth independently.
*/


//initialise the context
const AuthContext = createContext(null)

//wrap children with auth provider context
//this is used at 'index.js', so all components can access the context.
export function AuthProvider({children}){
    //create authentication state once at app launch.
    const auth = useAuth()

    //make auth state available to child components (the app)
    return (
        <AuthContext.Provider value={auth}>
            {children}
        </AuthContext.Provider>
    )
}

AuthProvider.PropTypes={
    children: PropTypes.node.isRequired
}

//use this for providing authorisation context.
//this retrieves our created auth context, allowing us to access its internals.
export function useAuthContext(){
    const context = useContext(AuthContext)

    if(context === null){
        throw new Error("Attempted to use context outside of AuthProvider")
    }

    return context
}