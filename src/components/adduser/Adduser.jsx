import React, { useState } from 'react';
import "./adduser.css";
import { arrayUnion, collection, getDocs, query, where, serverTimestamp, doc, setDoc, getDoc } from "firebase/firestore";
import { db } from '../../file/firebase';
import { useUserstore } from '../../file/Userstore';

function Adduser() {
  const { currentUser } = useUserstore();
  const [user, setUser] = useState(null);

  // Search for a user by username
  const handleSearch = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get("username");

    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("username", "==", username));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setUser(querySnapshot.docs[0].data());
      } else {
        setUser(null); // clear if not found
      }
    } catch (err) {
      console.log("Search error:", err);
    }
  };

  // Add a new chat between currentUser and the searched user
  const handleAdd = async () => {
  if (!user || !currentUser) return;

  try {
    const chatsRef = collection(db, "chats");
    const userChatsRef = collection(db, "userChats");

    const newChatRef = doc(chatsRef);
    await setDoc(newChatRef, {
      createdAt: Date.now(),
      message: [],
    });

    // Current user
    const currentUserDocRef = doc(userChatsRef, currentUser.id);
    const currentDocSnap = await getDoc(currentUserDocRef);
    const currentChats = currentDocSnap.exists() ? currentDocSnap.data().chats || [] : [];

    if (!currentChats.some(c => c.receiverId === user.id)) {
      await setDoc(currentUserDocRef, {
        chats: arrayUnion({
          chatId: newChatRef.id,
          lastMessage: "",
          receiverId: user.id,
          updatedAt: Date.now(),
        }),
      }, { merge: true });
    }

    // Other user
    const userDocRef = doc(userChatsRef, user.id);
    const userDocSnap = await getDoc(userDocRef);
    const userChatsArray = userDocSnap.exists() ? userDocSnap.data().chats || [] : [];

    if (!userChatsArray.some(c => c.receiverId === currentUser.id)) {
      await setDoc(userDocRef, {
        chats: arrayUnion({
          chatId: newChatRef.id,
          lastMessage: "",
          receiverId: currentUser.id,
          updatedAt: Date.now(),
        }),
      }, { merge: true });
    }

    setUser(null); // clear search

  } catch (err) {
    console.log("Add chat error:", err);
  }
};

  return (
    <div className='adduser'>
      <form onSubmit={handleSearch}>
        <input type="text" placeholder='Username' name='username' />
        <button type="submit">Search</button>
      </form>

      {user && (
        <div className="user">
          <div className="detail">
            <img src={user.avatar || "./avatar.png"} alt="avatar" />
            <span>{user.username}</span>
          </div>
          <button onClick={handleAdd}>Add User</button>
        </div>
      )}
    </div>
  );
}

export default Adduser;