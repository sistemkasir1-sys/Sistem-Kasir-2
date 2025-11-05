
import React, { useState } from 'react';
// Fix: Use initialized auth instance from firebase service (v8 compatible)
import { auth } from '../services/firebase';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { toast } from '../components/ui/Toast';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Fix: Use signInWithEmailAndPassword method from auth instance (v8 syntax)
      await auth.signInWithEmailAndPassword(email, password);
      // The onAuthStateChanged listener in App.tsx will handle the redirect.
      toast.success('Login successful!');
    } catch (error: any) {
      console.error("Login failed:", error);
      toast.error(error.message || 'Invalid credentials. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f1e0c6]">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[#6B4226]">KopiLoka POS</h1>
          <p className="mt-2 text-gray-600">Welcome back! Please sign in.</p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          <Input
            id="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
          <Input
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
          <Button type="submit" className="w-full" isLoading={isLoading} size="lg">
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
