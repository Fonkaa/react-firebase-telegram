import React, { useEffect, useState, useRef } from 'react';
import "./chat.css";
import EmojiPicker from 'emoji-picker-react';
import { doc, updateDoc, arrayUnion, getDoc, onSnapshot } from "firebase/firestore";
import { db } from '../../file/firebase';
import { useChatstore } from '../../file/Chatstore';
import { useUserstore } from '../../file/Userstore';
import Uplode from '../../file/Uplode';

const Chat = () => {
  const [chatUserBlocked, setChatUserBlocked] = useState([]); // blocked list of the chat user
const [currentUserBlockedList, setCurrentUserBlockedList] = useState([]); // currentUser blocked list   // you blocked the other user
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [img, setimage] = useState("");
  const [chat, setChat] = useState();
  const { chatId, user } = useChatstore();
  const { currentUser } = useUserstore();
  const endRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // Listen for chat messages
  useEffect(() => {
    if (!chatId) return;
    const unSub = onSnapshot(doc(db, "chats", chatId), (res) => {
      setChat(res.data());
    });
    return () => unSub();
  }, [chatId]);

  // Listen for blocked list of current chat user
  // Listen to the current chat user's blocked list
useEffect(() => {
  if (!user?.id) return;
  const userRef = doc(db, "users", user.id);
  const unsub = onSnapshot(userRef, (snapshot) => {
    const userData = snapshot.data();
    setChatUserBlocked(userData?.blocked || []);
  });
  return () => unsub();
}, [user?.id]);

// Listen to currentUser's blocked list
useEffect(() => {
  if (!currentUser?.id) return;
  const currentUserRef = doc(db, "users", currentUser.id);
  const unsub = onSnapshot(currentUserRef, (snapshot) => {
    const userData = snapshot.data();
    setCurrentUserBlockedList(userData?.blocked || []);
  });
  return () => unsub();
}, [currentUser?.id]);
  useEffect(() => {
    if (!user?.id) return;
    const userRef = doc(db, "users", user.id);
    const unsub = onSnapshot(userRef, (snapshot) => {
      const userData = snapshot.data();
      setChatUserBlocked(userData?.blocked || []);
    });
    return () => unsub();
  }, [user?.id]);

  // Determine blocked statuses dynamically
  useEffect(() => {
    if (!currentUser?.id) return;
    const currentUserRef = doc(db, "users", currentUser.id);
    const unsub = onSnapshot(currentUserRef, (snapshot) => {
      const userData = snapshot.data();
      setCurrentUserBlockedList(userData?.blocked || []);
    });
    return () => unsub();
  }, [currentUser?.id]);
const isCurrentUserBlocked = chatUserBlocked.includes(currentUser?.id); // the other user blocked you
const isReceiverBlocked = currentUserBlockedList.includes(user?.id); 

  // Emoji handler
  const handleEmoji = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    setOpen(false);
  };

  // Image handler
  const handleimage = (e) => {
    if (e.target.files[0]) {
      setimage({
        file: e.target.files[0],
        url: URL.createObjectURL(e.target.files[0])
      });
    }
  };

  // Send message
  const handlesend = async () => {
    if (!text.trim()) return;
    if (!chatId || !currentUser || !user) return;
    if (isCurrentUserBlocked || isReceiverBlocked) return; // prevent sending if blocked

    let imgUrl = null;
    try {
      if (img.file) {
        imgUrl = await Uplode(img.file);
      }

      await updateDoc(doc(db, "chats", chatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text: text,
          createdAt: new Date(),
          ...(imgUrl && { img: imgUrl }),
        }),
      });

      const userIDs = [currentUser.id, user.id];

      for (const id of userIDs) {
        const userChatRef = doc(db, "userChats", id);
        const userChatsSnapshot = await getDoc(userChatRef);

        if (userChatsSnapshot.exists()) {
          const userChatsData = userChatsSnapshot.data();
          const updatedChats = [...(userChatsData.chats || [])];

          const chatIndex = updatedChats.findIndex((c) => c.chatId === chatId);

          if (chatIndex !== -1) {
            updatedChats[chatIndex] = {
              ...updatedChats[chatIndex],
              lastMessage: { text },
              isSeen: id === currentUser.id,
              updatedAt: Date.now(),
            };
          } else {
            updatedChats.push({
              chatId,
              receiverId: id === currentUser.id ? user.id : currentUser.id,
              lastMessage: { text },
              isSeen: id === currentUser.id,
              updatedAt: Date.now(),
            });
          }

          await updateDoc(userChatRef, { chats: updatedChats });
        }
      }

    } catch (err) {
      console.log(err);
    }

    setimage({ file: null, url: "" });
    setText("");
  };

  return (
    <div className='chat'>
      <div className='top'>
        <div className='user'>
          <img src={user?.avatar || "./avatar.png"} alt="" />
          <div className='text'>
            <span>{user?.username}</span>
            <p>here is the first chat</p>
          </div>
        </div>
        <div className='icons'>
          <img src='./phone.png' alt="" />
          <img src='./video.png' alt="" />
          <img src='./info.png' alt="" />
        </div>
      </div>

      <div className='center'>
        {chat?.messages?.map((message) => (
          <div
            className={`message ${message.senderId === currentUser.id ? "message own" : "message"}`}
            key={message?.createdAt}
          >
            <div className='text'>
              {message.img && <img src={message.img} alt="" />}
              <p>{message.text}</p>
              <span>1 minutes ago</span>
            </div>
          </div>
        ))}
        {img.url && (
          <div className='message own'>
            <div className="texts">
              <img src={img.url} alt="" />
            </div>
          </div>
        )}
        <div ref={endRef}></div>
      </div>

      <div className='buttom'>
        <div className='icons'>
          <label htmlFor="file">
            <img src='./img.png' alt="" />
          </label>
          <input
            type='file'
            id='file'
            style={{ display: "none" }}
            onChange={handleimage}
            disabled={isCurrentUserBlocked || isReceiverBlocked}
          />
          <img src='./camera.png' alt="" />
          <img src='./mic.png' alt="" />
        </div>

        <input
          type='text'
          placeholder={
            isCurrentUserBlocked
              ? "You are blocked!"          // if they blocked you
              : isReceiverBlocked
              ? "User blocked"             // if you blocked them
              : "Type a message..."
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isCurrentUserBlocked || isReceiverBlocked}
        />

        <div className='emoji'>
          <img
            src='./emoji.png'
            alt=""
            onClick={() => setOpen((prev) => !prev)}
            style={{ pointerEvents: isCurrentUserBlocked || isReceiverBlocked ? "none" : "auto" }}
          />
          <div className='picker'>
            {open && <EmojiPicker onEmojiClick={handleEmoji} />}
          </div>
        </div>

        <button
          className='send'
          onClick={handlesend}
          disabled={isCurrentUserBlocked || isReceiverBlocked}
        >
          {isCurrentUserBlocked
            ? "Blocked"
            : isReceiverBlocked
            ? "User blocked"
            : "Send"}
        </button>
      </div>
    </div>
  );
};

export default Chat;