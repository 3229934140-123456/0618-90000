import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Home from "@/pages/Home";
import ItemDetail from "@/pages/ItemDetail";
import Publish from "@/pages/Publish";
import Shop from "@/pages/Shop";
import Wanted from "@/pages/Wanted";
import Orders from "@/pages/Orders";
import Messages from "@/pages/Messages";
import Profile from "@/pages/Profile";
import Login from "@/pages/Login";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { useAuthStore } from "./store/authStore";

function AppContent() {
  const location = useLocation();
  const { fetchCurrentUser, isAuthenticated, setUnreadCount } = useAuthStore();

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
    }
  }, [isAuthenticated, location.pathname]);

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch('/api/messages/unread-count', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setUnreadCount(data.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  const hideHeader = location.pathname === '/login' || location.pathname === '/register';
  const hideBottomNav = location.pathname === '/login' || location.pathname === '/register' || location.pathname.startsWith('/item/');

  return (
    <div className="min-h-screen bg-warm-50">
      {!hideHeader && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/item/:id" element={<ItemDetail />} />
          <Route path="/publish" element={<Publish />} />
          <Route path="/shop/:id" element={<Shop />} />
          <Route path="/wanted" element={<Wanted />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />
        </Routes>
      </main>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
