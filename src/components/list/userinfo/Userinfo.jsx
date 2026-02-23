import React from 'react'
import "./userinfo.css"
import { useUserstore } from '../../../file/Userstore';
function Userinfo() {
    const {currentUser} = useUserstore();
  return (
    <div className='userinfo' >
        <div className='user'>
             <img src={currentUser.avatar|| './avatar.png' }/>
             <h2>{currentUser.username}</h2>
        </div>
         <div className='icons'>
         <img src='./more.png' />
          <img src='./video.png' />
           <img src='./edit.png' />
         </div>
    </div>
  )
}

export default Userinfo
