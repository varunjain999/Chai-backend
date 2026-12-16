import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'



import Register from './components/registerForm'
import LoginForm from './components/loginForm'
import Home from './components/home';
import ProtectedRoutes from './components/protectedRoutes';
import { AuthProvider } from './context/authContext';

function App() {
  

  return (
    <BrowserRouter>
    <AuthProvider>
        <Routes>
            <Route path="/login" element ={<LoginForm />}/>
            <Route path="/register" element ={<Register />}/>
            <Route element={<ProtectedRoutes/>}>
              <Route path="/home" element ={<Home />}/>
            </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
