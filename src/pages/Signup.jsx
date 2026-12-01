import { useState } from 'react';
import './login.css';
import {useNavigate} from "react-router-dom"
import axios from 'axios';

function Signup() {
    const navigate=useNavigate();
    const[username,setUsername] = useState("");
    const[email,setEmail] = useState("");
    const[password,setPassword] = useState("");

    async function HandleSignup (){
        try {
            const res = await axios.post("http://localhost:3000/signup",{
                username,
                email,
                password
            })
            alert(res.data.message);
            navigate("/login");
        } catch (error) {
            alert(error.response?.data?.message || "Signup failed");
        }
    }
  return (
    <>
    <div className='details'>
        
      <div className="loginname">
        <h1>Sign In</h1>
        <input type="text" placeholder='Enter your username' onChange={(e)=>setUsername(e.target.value)} ></input>
        <input type="email" placeholder='Enter Email id' onChange={(e)=>setEmail(e.target.value)}  ></input>
        <input type="password" placeholder='Enter Password' onChange={(e)=>setPassword(e.target.value)} ></input>
        <button onClick={HandleSignup}>Login</button> 
      </div>
    </div>       
    </>
  )
}

export default Signup