import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'



import Register from './components/registerForm'
import LoginForm from './components/loginForm'
import Home from './components/home';

function App() {
  

  return (
    <BrowserRouter>
        <Routes>
            <Route path="/login" element ={<LoginForm />}/>
            <Route path="/register" element ={<Register />}/>
            <Route path="/home" element ={<Home />}/>
        </Routes>
    </BrowserRouter>
  )
}

export default App
