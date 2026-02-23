import React from 'react';
import "./detail.css";
import { auth, db } from '../../file/firebase';
import { useChatstore } from '../../file/Chatstore';
import { arrayRemove, arrayUnion, doc, updateDoc } from 'firebase/firestore';
import { useUserstore } from '../../file/Userstore';

function Detail() {
  const { chatId, user, isCurrentUserBlocked, isReceiverBlocked, changeBlock } = useChatstore();
  const { currentUser } = useUserstore();

  // Block user
  const handleBlock = async () => {
    if (!user || !currentUser) return;

    try {
      await updateDoc(doc(db, "users", currentUser.id), {
        blocked: arrayUnion(user.id),
      });

      changeBlock(user.id, true); // update store immediately
      console.log("User blocked successfully");
    } catch (err) {
      console.error("Error blocking user:", err);
    }
  };

  // Unblock user
  const handleUnblock = async () => {
    if (!user || !currentUser) return;

    try {
      await updateDoc(doc(db, "users", currentUser.id), {
        blocked: arrayRemove(user.id),
      });

      changeBlock(user.id, false); // update store immediately
      console.log("User unblocked successfully");
    } catch (err) {
      console.error("Error unblocking user:", err);
    }
  };

  return (
    <div className='detail'>
      <div className='user'>
        <img src={user?.avatar || "./avatar.png"} alt="avatar" />
        <h2>{user?.username}</h2>
      </div>

      <div className='info'>
        <div className='option'>
          <div className="title">
            <span>Chat Setting</span>
            <img src='./arrowUp.png'></img>
          </div>
        </div>
         <div className='option'>
          <div className="title">
            <span>privacy & help</span>
            <img src='./arrowUp.png'></img>
          </div>
        </div>
         <div className='option'>
          <div className="title">
            <span>share files</span>
            <img src='./arrowUp.png'></img>
          </div>
        </div>
         <div className='option'>
          <div className="title">
            <span>shared photos</span>
            <img src='./arrowDown.png'></img>
          </div>
          <div className="photos">
          <div className="photoitem">
            <div className="photodetail"> <img  src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNn3ygM-e3ezPhbth7zvDi4SFy0JTCHPIatg&s'/>
            <span className='span'>photo name</span></div>
            <img  src='./download.png 'className='down'/>
          </div>
        </div>
      <div className="photos">
        <div className="photoitem">
            <div className="photodetail"> <img  src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNn3ygM-e3ezPhbth7zvDi4SFy0JTCHPIatg&s'/>
            <span>photo name</span></div>
            <img  src='./download.png' className='down'/>
          </div>
        </div>
        <div className="photos">
        <div className="photoitem">
            <div className="photodetail"> <img  src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNn3ygM-e3ezPhbth7zvDi4SFy0JTCHPIatg&s'/>
            <span>photo name</span></div>
            <img  src='./download.png' className='down'/>
          </div>
        </div>
        <div className="photos">
        <div className="photoitem">
            <div className="photodetail"> <img  src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNn3ygM-e3ezPhbth7zvDi4SFy0JTCHPIatg&s'/>
            <span>photo name</span></div>
            <img  src='./download.png' className='down'/>
          </div>
        </div>
      </div>
        <button onClick={handleBlock}>
          {isCurrentUserBlocked
            ? "You are blocked!"
            : isReceiverBlocked
            ? "User blocked"
            : "Block user"}
        </button>

        <button onClick={handleUnblock}>
          {isReceiverBlocked ? "Unblock user" : "Unblocked"}
        </button>

        <button className='logout' onClick={() => auth.signOut()}>
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Detail;