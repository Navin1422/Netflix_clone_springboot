import { Routes, Route } from 'react-router-dom'
import HomeScreen from './pages/HomeScreen'
import LoginScreen from './pages/LoginScreen'
import ProfileScreen from './pages/ProfileScreen'
import SignupScreen from './pages/SignupScreen'
import './App.css'

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<LoginScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/browse" element={<HomeScreen />} />
      </Routes>
    </div>
  )
}

export default App
