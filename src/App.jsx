import Detail from "./components/detail/detail.jsx";
import List from "./components/list/List";
import Login from './components/login/Login.jsx';
import Chat from "./components/chat/chat.jsx";
import Notificato from "./components/notification/Notificato.jsx";
import { useEffect } from "react";
import { OAuthCredential } from "firebase/auth/web-extension";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./file/firebase.js";
import { useUserstore } from "./file/Userstore.js";
import { useChatstore } from "./file/Chatstore.js";
const App = () => {
  const { isLoading, currentUser, fetchUserInfo } = useUserstore();
 const { chatId} = useChatstore();
useEffect(() => {
  const unSub = onAuthStateChanged(auth, (user) => {
    fetchUserInfo(user?.uid);
  });

  return () => {
    unSub();
  };
}, [fetchUserInfo]);
if (isLoading) return <div className="loading">Loading....</div>;
  return (
  <div className='conatiner'>
  {currentUser ? (
    <>
      <List />

      {chatId ? (
        <>
          <Chat />
          <Detail />
        </>
      ) : (
        // Show this when no chat is selected
        <div className="no-chat-selected" style={{ padding: "2rem", textAlign: "center", color: "#1bab23" }}>
          Start a message
        </div>
      )}
    </>
  ) : (
    <Login />
  )}
  
  <Notificato />
</div>
  );
};

export default App