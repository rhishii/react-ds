import './login.css';
import { useState } from 'react';
import {useNavigate} from "react-router-dom"
import axios from 'axios';

    

function Login() {
  const navigate = useNavigate();
  const[email,setEmail ] = useState("");
    const[password,setPassword] = useState("");

    async function handlelogin(){
      try {
        const res = await axios.post("http://localhost:3000/login",{
          email,
          password,
        })
        alert(res.data.message);
        navigate("/home");
      } catch (error) {
        alert(error);
      }
    }
  return (
    <>
    <div className='details'>
        
      <div className="loginname">
        <h1>Sign In</h1>
        <input type="text" placeholder='Enter Email id'  onChange={(e)=>setEmail(e.target.value)} ></input>
        <input type="password" placeholder='Enter Password'  onChange={(e)=>setPassword(e.target.value)} ></input>
        <button onClick={handlelogin}>Login</button> 
      </div>
    </div>       
    </>
  )
}

export default Login