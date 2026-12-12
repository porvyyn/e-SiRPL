import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext(null);
const googleProvider = new GoogleAuthProvider();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchUserProfile(uid) {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (err) {
      console.error('Gagal mengambil profil user dari Firestore:', err);
      return null;
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const profile = await fetchUserProfile(user.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function register({ email, password, nama, role, nomorInduk }) {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: nama });

    const profileData = {
      uid: user.uid,
      nama,
      email,
      role,
      nomorInduk,
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', user.uid), profileData);
    setUserProfile(profileData);
    return user;
  }

  async function login(email, password) {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    const profile = await fetchUserProfile(user.uid);
    if (profile) {
      setUserProfile(profile);
    }
    return { user, profile };
  }

  async function loginWithGoogle(selectedRole = 'siswa') {
    const { user } = await signInWithPopup(auth, googleProvider);
    let profile = await fetchUserProfile(user.uid);

    if (!profile) {
      profile = {
        uid: user.uid,
        nama: user.displayName || user.email?.split('@')[0] || 'Pengguna',
        email: user.email || '',
        role: selectedRole,
        nomorInduk: '',
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'users', user.uid), profile);
      } catch (err) {
        console.error('Gagal menyimpan profil Google baru ke Firestore:', err);
      }
    }

    setUserProfile(profile);
    return { user, profile };
  }

  async function logout() {
    await signOut(auth);
    setUserProfile(null);
  }

  const value = {
    currentUser,
    userProfile,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}