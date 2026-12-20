
import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router';

import axios from 'axios';
import './TopBar.css';

function TopBar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const pathParts = location.pathname.split('/');
  const page = pathParts[1];
  const userId = pathParts[2];

  const [version, setVersion] = useState(null);
  const [pageUser, setPageUser] = useState(null);
  const [loadedUserId, setLoadedUserId] = useState(null);

  // Серверээс хувилбарын дугаар авах
  useEffect(() => {
    axios.get('/test/info')
      .then((response) => {
        setVersion(response.data.__v);
      })
      .catch((error) => {
        console.error('Version авахад алдаа гарлаа:', error);
      });
  }, []);

  // Тухайн профайлын хэрэглэгчийн мэдээлэл авах
  useEffect(() => {
    if ((page === 'users' || page === 'photos') && userId) {
      let isMounted = true;

      axios.get(`/user/${userId}`)
        .then((response) => {
          if (isMounted) {
            setPageUser(response.data);
            setLoadedUserId(userId);
          }
        })
        .catch((error) => {
          console.error('Хэрэглэгчийн мэдээллийг авахад алдаа гарлаа:', error);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [page, userId]);


  const currentPageUser = loadedUserId === userId ? pageUser : null;
  let pageTitle = 'PhotoShare апп';

  if (page === 'users' && currentPageUser) {
    pageTitle = `${currentPageUser.first_name} ${currentPageUser.last_name}-ийн мэдээлэл`;
  } else if (page === 'photos' && currentPageUser) {
    pageTitle = `${currentPageUser.first_name} ${currentPageUser.last_name}-ийн зургууд`;
  } else if (page === 'users') {
    pageTitle = 'Хэрэглэгчдийн жагсаалт';
  }

  return (
    <AppBar className="icsi301-topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h6" color="inherit">
          Togtokhturmunkh PhotoShare апп
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Typography variant="body1" color="inherit" sx={{ mr: 2 }}>
          Version: {version !== null ? version : '...'}
        </Typography>

        <Typography variant="h6" color="inherit" sx={{ mr: 2 }}>
          {pageTitle}
        </Typography>

        {user ? (
          <>
            <Typography color="inherit" sx={{ mr: 2 }}>
              Сайн уу? {user.first_name}
            </Typography>

            <button onClick={() => navigate(`/photos/${user._id}`)}>
              Зураг нэмэх
            </button>
            <Button
              color="inherit"
              onClick={onLogout}
            >
              Logout
            </Button>
          </>
        ) : (
          <Button
            color="inherit"
            onClick={() => navigate('/login-register')}
          >
            Нэвтэрнэ үү
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
