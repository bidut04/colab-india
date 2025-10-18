import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import UserContext from '../contexts/UserContext';

const Login = () => {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext); // ✅ Fix: Destructure context correctly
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

  const submitHandler = async (e) => {
    e.preventDefault();

    const loginUser = { email, password };

    try {
      const response = await axios.post('http://localhost:3000/user/login', loginUser);
      console.log('Login response:', response);
     
      console.log('Login successful:', response.data);

      setUser(response.data.user); // ✅ Set user in context
    

      localStorage.setItem('accessToken', response.data.accessToken); // Store token in local storage
      // localStorage.setItem('refreshToken', response.data.refreshToken); // Store refresh token in local storage
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Left Image */}
      <div className="w-full hidden md:block">
        <img
          src="https://source.unsplash.com/800x800/?technology,login"
          alt="login visual"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Form Section */}
      <div className="w-full flex flex-col items-center justify-center px-4">
        <form onSubmit={submitHandler} className="md:w-96 w-80 flex flex-col items-center">
          <h2 className="text-4xl text-gray-900 font-medium">Login</h2>
          <p className="text-sm text-gray-500 mt-3">Welcome back! Please log in to continue</p>

          <div className="w-full mt-8" id="googleSignInDiv" />

          <div className="flex items-center gap-4 w-full my-5">
            <div className="w-full h-px bg-gray-300"></div>
            <p className="text-sm text-gray-500">or sign in with email</p>
            <div className="w-full h-px bg-gray-300"></div>
          </div>

          <div className="flex items-center w-full border border-gray-300 h-12 rounded-full pl-6 gap-2">
            <input
              type="email"
              placeholder="Email id"
              className="bg-transparent text-gray-600 placeholder-gray-500 outline-none text-sm w-full h-full"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              name="email"
            />
          </div>

          <div className="flex items-center mt-6 w-full border border-gray-300 h-12 rounded-full pl-6 gap-2">
            <input
              type="password"
              placeholder="Password"
              className="bg-transparent text-gray-600 placeholder-gray-500 outline-none text-sm w-full h-full"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              name="password"
            />
          </div>

          <div className="w-full flex items-center justify-between mt-8 text-gray-500 text-sm">
            <div className="flex items-center gap-2">
              <input className="h-4 w-4" type="checkbox" id="remember" />
              <label htmlFor="remember">Remember me</label>
            </div>
            <a href="#" className="underline">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="mt-8 w-full h-11 rounded-full text-white bg-indigo-500 hover:opacity-90 transition-opacity"
          >
            Login
          </button>

          <p className="text-gray-500 text-sm mt-4">
            Don’t have an account?{' '}
            <a className="text-indigo-500 hover:underline" href="#">
              Sign up
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
