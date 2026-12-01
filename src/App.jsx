import './App.css'
import Login from './pages/Login';
import Home from './pages/Home';
import Movie from './pages/Movie';
import Movies from './pages/Movies';
import Series from './pages/Series';
import MyList from './pages/MyList';
import Search from './pages/Search';
import Trending from './pages/Trending';
import Games from './pages/Games';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
function App() {

  return (
    <>
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Navigate to='/home' replace />}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/signup' element={<Signup/>}/>
      <Route path='/home' element={<Home/>}/>
      <Route path='/movie' element={<Movie/>}/>
      <Route path='/movies' element={<Movies/>}/>
      <Route path='/series' element={<Series/>}/>
      <Route path='/my-list' element={<MyList/>}/>
      <Route path='/search' element={<Search/>}/>
      <Route path='/trending' element={<Trending/>}/>
      <Route path='/games' element={<Games/>}/>
    </Routes>
    </BrowserRouter>
    </>
  )
}
export default App

