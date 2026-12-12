/**
 * DemoContext — menggantikan AuthContext & Firebase calls
 * saat VITE_FIREBASE_API_KEY tidak dikonfigurasi.
 *
 * Menyediakan fungsi dan state yang identik dengan AuthContext
 * sehingga seluruh komponen bekerja tanpa perubahan.
 */
import { createContext, useContext, useState } from 'react';
import { DEMO_USERS } from './demoData';

const DemoAuthContext = createContext(null);

export function DemoAuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  async function login(email) {
    // Pilih role berdasarkan email demo
    const profile =
      email === 'siswa@demo.com' ? DEMO_USERS.siswa : DEMO_USERS.guru;
    const fakeUser = { uid: profile.uid, email: profile.email, displayName: profile.nama };
    setCurrentUser(fakeUser);
    setUserProfile(profile);
    return fakeUser;
  }

  async function register({ email, nama, role, nomorInduk }) {
    const profile = { uid: `demo-${Date.now()}`, nama, email, role, nomorInduk };
    const fakeUser = { uid: profile.uid, email, displayName: nama };
    setCurrentUser(fakeUser);
    setUserProfile(profile);
    return fakeUser;
  }

  async function logout() {
    setCurrentUser(null);
    setUserProfile(null);
  }

  return (
    <DemoAuthContext.Provider
      value={{ currentUser, userProfile, loading: false, login, register, logout }}
    >
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  return useContext(DemoAuthContext);
}
