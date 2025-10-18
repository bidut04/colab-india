import React from 'react'
import { useState } from 'react';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import UserContext from '../contexts/UserContext';

const register = () => {

    const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext); // ✅ Fix: Destructure context correctly
  const [name, setname] = useState('')
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const parseJwt = (token) => {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      return null;
    }
  };

  const handleGoogleCallback = async (response) => {
    const userInfo = parseJwt(response.credential);
    if (!userInfo) return;

    const { sub: googleId, name, email, picture } = userInfo;

    console.log('Google User Info:', { googleId, name, email, picture });

    try {
      const res = await axios.post('http://localhost:3000/user/google-login', {
        googleId,
        name,
        email,
      });


      if (res.status === 200) {
        console.log('Login successful:', res.data);
        setUser(res.data.user);

            localStorage.setItem('accessToken', res.data.accessToken);
        console.log(user);
         // ✅ Save user to context
        navigate('/');
      } else {
        console.error('Login failed:', res.data);
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  useEffect(() => {
    /* global google */
    if (window.google) {
      google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleGoogleCallback,
      });

      console.log('GOOGLE_CLIENT_ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);

      google.accounts.id.renderButton(document.getElementById('googleSignInDiv'), {
        theme: 'outline',
        size: 'large',
        width: '100%',
      });
    }
  }, []);
  const newUser={
    name:name,
    email:email,
    password:password
  }
  return (
    <div>register</div>
  )
}

export default register