import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    signInWithPopup,
    GoogleAuthProvider,
    sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                const userDocRef = doc(db, 'users', firebaseUser.uid);
                try {
                    const userDoc = await getDoc(userDocRef);
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        setUser({
                            id: firebaseUser.uid, // mapped to 'id' for compatibility with existing components
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: userData.name,
                            role: userData.role
                        });
                    } else {
                        const defaultName = firebaseUser.displayName || firebaseUser.email.split('@')[0];
                        const role = firebaseUser.email === 'innoversalengineering@gmail.com' ? 'admin' : 'participant';
                        const newUserData = {
                            name: defaultName,
                            email: firebaseUser.email,
                            role: role,
                            createdAt: new Date().toISOString()
                        };
                        await setDoc(userDocRef, newUserData);
                        setUser({
                            id: firebaseUser.uid,
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: newUserData.name,
                            role: newUserData.role
                        });
                    }
                } catch (e) {
                    console.error("Error reading/writing user doc: ", e);
                    const role = firebaseUser.email === 'innoversalengineering@gmail.com' ? 'admin' : 'participant';
                    setUser({
                        id: firebaseUser.uid,
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        name: firebaseUser.email.split('@')[0],
                        role: role
                    });
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        await signInWithEmailAndPassword(auth, email, password);
    };

    const register = async (name, email, password) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        const role = email === 'innoversalengineering@gmail.com' ? 'admin' : 'participant';
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await setDoc(userDocRef, {
            name,
            email,
            role,
            createdAt: new Date().toISOString()
        });
    };

    const loginWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        const firebaseUser = userCredential.user;
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        try {
            const userDoc = await getDoc(userDocRef);
            if (!userDoc.exists()) {
                const role = firebaseUser.email === 'innoversalengineering@gmail.com' ? 'admin' : 'participant';
                await setDoc(userDocRef, {
                    name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                    email: firebaseUser.email,
                    role: role,
                    createdAt: new Date().toISOString()
                });
            }
        } catch (e) {
            console.error("Error writing user doc during Google login: ", e);
        }
    };

    const resetPassword = async (email) => {
        await sendPasswordResetEmail(auth, email);
    };

    const logout = async () => {
        await signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, loginWithGoogle, resetPassword, logout, loading, isAdmin: user?.role === 'admin' }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

