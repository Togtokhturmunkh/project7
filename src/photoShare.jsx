import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
  useNavigate,
} from 'react-router';

import { Grid } from '@mui/material';
import axios from 'axios';

import './styles/main.css';
import TopBar from './components/TopBar/TopBar';
import UserDetail from './components/UserDetail/UserDetail';
import UserList from './components/UserList/UserList';
import UserPhotos from './components/UserPhotos/UserPhotos';
import LoginRegister from './components/LoginRegister/LoginRegister.jsx';

// Аппын үндсэн Layout
function PhotoShareLayout({ user, onLogout }) {
  return (
    <Grid container>
      <Grid item xs={12}>
        <TopBar user={user} onLogout={onLogout} />
      </Grid>

      {user && (
        <Grid item xs={3}>
          <UserList />
        </Grid>
      )}

      <Grid item xs={user ? 9 : 12}>
        <Outlet />
      </Grid>
    </Grid>
  );
}

// Login амжилттай болсны дараа хэрэглэгчийн хуудас руу шилжүүлэх
function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  const handleLogin = (user) => {
    onLogin(user);
    navigate(`/users/${user._id}`);
  };

  return <LoginRegister onLogin={handleLogin} />;
}

// Нэвтэрсэн эсэхийг шалгах хамгаалалт
function RequireLogin({ user }) {
  return user ? <Outlet /> : <Navigate to="/login-register" replace />;
}

// Үндсэн компонент
function PhotoShare() {
  const [user, setUser] = useState(null);

  // Logout хийх
  const handleLogout = async () => {
    try {
      await axios.post('/admin/logout');
      setUser(null);
    } catch (err) {
      console.error('Logout хийхэд алдаа гарлаа:', err);
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PhotoShareLayout
              user={user}
              onLogout={handleLogout}
            />
          }
        >
          {/* Нэвтрэх хуудас */}
          <Route
            path="login-register"
            element={<LoginPage onLogin={setUser} />}
          />

          {/* Нэвтэрсэн хэрэглэгчид зориулсан хуудсууд */}
          <Route element={<RequireLogin user={user} />}>
            <Route path="users" element={<UserList />} />
            <Route path="users/:userId" element={<UserDetail />} />
            <Route path="photos/:userId" element={<UserPhotos />} />
          </Route>

          {/* Нүүр хуудас */}
          <Route
            index
            element={
              user
                ? <Navigate to={`/users/${user._id}`} replace />
                : <Navigate to="/login-register" replace />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default PhotoShare;
