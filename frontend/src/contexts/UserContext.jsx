import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const UserContext = createContext({
  user: null,
  setUser: () => {},
});

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      let token = localStorage.getItem('accessToken');
      if (!token) return;

      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setUser(response.data.user);
      } catch (error) {
        const msg = error.response?.data?.message || error.message;

        if (msg === 'Access token expired, please refresh token') {
          try {
            // Try to refresh access token
            const refreshResponse = await axios.get(
              `${import.meta.env.VITE_API_URL}/auth/refresh-token`,
              { withCredentials: true }
            );
            const newAccessToken = refreshResponse.data.accessToken;
            localStorage.setItem('accessToken', newAccessToken);

            // Retry fetching user with new token
            const retryResponse = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
              headers: { Authorization: `Bearer ${newAccessToken}` },
              withCredentials: true,
            });
            setUser(retryResponse.data.user);
          } catch (refreshError) {
            console.error('Refresh token failed:', refreshError);
            setUser(null);
            localStorage.removeItem('accessToken');
          }
        } else {
          console.error('Failed to fetch user from token:', msg);
          setUser(null);
          localStorage.removeItem('accessToken');
        }
      }
    };

    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
