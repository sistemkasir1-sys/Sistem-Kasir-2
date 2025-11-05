
import React, { useState, useEffect, useCallback } from 'react';
// Fix: Use Firebase v8 compatible imports
// Fix: Corrected firebase imports to use the v8 compat layer.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
// Fix: Import auth and db instances directly from firebase service
import { auth, db } from './services/firebase'; // Ensure firebase is initialized
import { AuthUser } from './types';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import CashierPOS from './pages/cashier/CashierPOS';
import Spinner from './components/ui/Spinner';
// Fix: ToastContainer is a named export, and the Toast type is not used in this file.
import { ToastContainer, toast } from './components/ui/Toast';

const App: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fix: Use onAuthStateChanged method from the auth instance (v8 syntax)
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser: firebase.User | null) => {
      if (firebaseUser) {
        try {
          // Fix: Use db.ref() for v8 syntax
          const userRef = db.ref(`users/${firebaseUser.uid}`);
          // Fix: Use .get() method on the reference for v8 syntax
          const snapshot = await userRef.get();
          if (snapshot.exists()) {
            const userData = snapshot.val();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email!,
              role: userData.role,
              name: userData.name,
            });
          } else {
            // User exists in Auth but not in DB, treat as logged out
            setUser(null);
            toast.error("User data not found in database.");
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
          toast.error("Failed to fetch user data.");
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await auth.signOut();
      setUser(null);
      toast.success("Logged out successfully.");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f9f9f9]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      {!user ? (
        <LoginPage />
      ) : user.role === 'admin' ? (
        <AdminDashboard user={user} onLogout={handleLogout} />
      ) : (
        <CashierPOS user={user} onLogout={handleLogout} />
      )}
    </>
  );
};

export default App;
