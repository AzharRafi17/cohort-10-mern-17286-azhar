// The auth context object. AuthProvider fills it; useAuth reads it.
import { createContext } from 'react';

const AuthContext = createContext(null);

export default AuthContext;
