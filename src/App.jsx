import { AuthProvider, useAuth } from './context/AuthContext';
import { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import IntegratedMusicPlayer from './components/MusicPlayer';
import './App.css';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(true);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-black">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return showLogin ? (
      <Login
        onSwitchToRegister={() => setShowLogin(false)}
        onLoginSuccess={() => {}}
      />
    ) : (
      <Register
        onSwitchToLogin={() => setShowLogin(true)}
        onRegisterSuccess={() => {}}
      />
    );
  }

  return <IntegratedMusicPlayer />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;