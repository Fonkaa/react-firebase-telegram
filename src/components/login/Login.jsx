import { useState } from "react";
import "./login.css";
import { toast } from "react-toastify";
import { createUserWithEmailAndPassword,signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../file/firebase";
import { doc, setDoc } from "firebase/firestore";
const Login = () => {
  const [avatar, setAvatar] = useState({
    file: null,
    url: ""
  });
const [loginLoading, setLoginLoading] = useState(false);
const [registerLoading, setRegisterLoading] = useState(false);
  const handleAvatar = (e) => {
    if (e.target.files[0]) {
      setAvatar({
        file: e.target.files[0],
        url: URL.createObjectURL(e.target.files[0])
      });
    }
  };
const handlelogin=async e=>{
  e.preventDefault();
  setLoginLoading(true);
  //toast.warn("please,create an account")
   const formData = new FormData(e.target);
  const data = Object.fromEntries(formData); // { username, email, password }

  const {email, password } = data;

   try{
    await signInWithEmailAndPassword (auth,email,password);
    }
    catch(err){
      console.log(err);
    toast.error(err.message);
    }
    finally{
      setLoginLoading(false);
    }
}
const handleregister = async (e) => {
  e.preventDefault();
setRegisterLoading(true)
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData); // { username, email, password }

  const { username, email, password } = data;

  try {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", res.user.uid), {
      username,
      email,
      id: res.user.uid,
      blocked: []
    });

    await setDoc(doc(db, "userchats", res.user.uid), {
      chats: []
    });

    toast.success("Account created!");
  } catch (err) {
    console.log(err);
    toast.error(err.message);
  }
  finally{
    setRegisterLoading(false)
  }
};
  return (
    <div className="login">
      <div className="item">
        <h2>Welcome,</h2>
        <form onSubmit={handlelogin}>
          <input type="text" placeholder="email" name="email" />
          <input type="password" placeholder="password" name="password" />
<button disabled={loginLoading}>
  {loginLoading ? "Loading..." : "Sign In"}
</button>
        </form>
      </div>

      <div className="separator"></div>

      <div className="item">
        <h2>Create An Account</h2>
        <form onSubmit={handleregister}>
          <label htmlFor="file">
            <img src={avatar.url || "./avatar.png"} alt="" />
            Upload an image
          </label>
          <input
            type="file"
            id="file"
            style={{ display: "none" }}
            onChange={handleAvatar}
          />
          <input type="text" placeholder="username" name="username" />
          <input type="text" placeholder="email" name="email" />
          <input type="password" placeholder="password" name="password" />
<button disabled={registerLoading }>
  {registerLoading ? "Loading..." : "Sign Up"}
</button>
        </form>
      </div>
    </div>
  );
};

export default Login;