import React, { useEffect, useState } from 'react';
import "./chatlist.css";
import Adduser from '../../adduser/Adduser';
import { useUserstore } from '../../../file/Userstore';
import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../../file/firebase';
import { useChatstore } from '../../../file/Chatstore';

function Chatlist() {
  const [chats, setChats] = useState([]);
  const [addMode, setAddMode] = useState(false);
  const { currentUser } = useUserstore();
const {chatId, changeChat} = useChatstore();
const [input, setinput] = useState("");
console.log(chatId)
  useEffect(() => {
    if (!currentUser?.id) return;

    const unSub = onSnapshot(
      doc(db, "userChats", currentUser.id),
      async (res) => {
        if (!res.exists()) return;

        const items = res.data()?.chats || [];

        const promises = items.map(async (item) => {
          const userDocRef = doc(db, "users", item.receiverId);
          const userDocSnap = await getDoc(userDocRef);
          const user = userDocSnap.data();
          return { ...item,
    isSeen: !!item.isSeen, 
    user,};
        });

        const chatData = await Promise.all(promises);

        setChats(chatData.sort((a, b) => b.updatedAt - a.updatedAt));
      }
    );

    return () => unSub();
  }, [currentUser]);
  const handleselect = async (chat) => {
    console.log(chat.chatId, chat.isSeen);
  const userchats = chats.map(item => {
    const { user, ...rest } = item;
    return rest;
  });

  const chatIndex = userchats.findIndex(
    item => item.chatId === chat.chatId
  );

  if (chatIndex === -1) {
    console.log("Chat not found");
    return;
  }

  userchats[chatIndex].isSeen = true;

  const userChatRef = doc(db, "userChats", currentUser.id);

  try {
    await updateDoc(userChatRef, {
      chats: userchats,
    });

    changeChat(chat.chatId, chat.user);
  } catch (err) {
    console.log(err);
  }
};
const filteredChats = chats.filter(c => 
  c.user?.username?.toLowerCase().includes(input?.toLowerCase() || "")
);
    return (
    <div className='chatlist'>
      <div className='search'>
        <div className='searchbar'>
          <img src='./search.png' alt=''/>
          <input type='text' placeholder='Search' onChange={(e)=>setinput(e.target.value)}/>
        </div>
        <img
          src={ addMode ? "./minus.png" : './plus.png' }
          className='image1'
          onClick={() => setAddMode(prev => !prev)}
          alt='toggle'
        />
      </div>

      {filteredChats.map((chat) => (
        <div className='items' key={chat.chatId}onClick={() => handleselect(chat)}   style={{
      backgroundColor: chat.isSeen ? "transparent" : "#5183fe",
    }}>
          <img src={chat.user.avatar || './avatar.png'} alt=''/>
          <div className='text'>
            <span>{chat.user.username}</span>
            <p>{chat.lastMessage?.text || "No messages yet"}</p>
          </div>
        </div>
      ))}

      {addMode && <Adduser />}
    </div>
  );
  }

  


export default Chatlist;