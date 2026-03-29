/// <reference types="vite/client" />
import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import Navigation from "./components/Navigation";
import OceanCanvas from "./components/OceanCanvas";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import NotFound from "./pages/not-found";
import { useAuth } from "./AuthContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/profile" component={Profile} />
      <Route path="/chat" component={Chat} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const { user, loading, login } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative min-h-screen bg-black text-[#CCF5F2] font-sans flex items-center justify-center overflow-hidden">
        <OceanCanvas />
        <div className="relative z-10 glass-deep p-8 max-w-md w-full mx-4 text-center rounded-2xl border border-teal-500/30 shadow-[0_0_50px_rgba(20,184,166,0.15)]">
          <h1 className="font-display text-4xl text-teal-300 mb-2">ALGA</h1>
          <p className="text-teal-100/70 font-serif mb-8">Hành trình dưới đáy biển sâu</p>
          <button 
            onClick={login}
            className="w-full bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/50 text-teal-100 py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Đăng nhập với Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <div className="relative min-h-screen bg-black text-[#CCF5F2] font-sans selection:bg-teal-500/30">
        {/* Global animated background canvas */}
        <OceanCanvas />
        
        {/* Global Navigation */}
        <Navigation />
        
        {/* Main Content Area */}
        <main className="relative z-10 flex-1 flex flex-col min-h-screen">
          <Router />
        </main>
      </div>
    </WouterRouter>
  );
}
