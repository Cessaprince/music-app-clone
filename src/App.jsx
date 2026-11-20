import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import Home from './pages/Home'
import GetStarted from './pages/GetStarted'
import Login from './pages/Login'
import Register from './pages/Register'
import CollectionDetails from './pages/CollectionDetails'
import Library from './pages/Library'


const App = () => {
  return (
    <Routes>
      {/* pages connected through the dashboard*/}
      <Route path="/" element={<Dashboard />}>
        <Route index element={<Home />} />
        <Route path="collection/:type" element={<CollectionDetails />}></Route>
        <Route path="library" element={<Library />} />
      </Route>
      <Route path="get-started" element={<GetStarted />}></Route>
      <Route path="login" element={<Login />}></Route>
      <Route path="register" element={<Register />}></Route>
    </Routes>
  )
}

export default App