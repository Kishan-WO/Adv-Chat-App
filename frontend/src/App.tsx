import { Route, Routes } from "react-router";
import "./App.css";
import SignUpPage from "./pages/SignUpPage.js";
import ChatPage from "./pages/ChatPage.js";
import SignInPage from "./pages/SignInPage.js";

function App() {
  return (
    <>
      <div className="min-h-screen bg-slate-900 relative flex items-center justify-center p-4 overflow-hidden">
        <div className="absolute top-0 -left-4 size-96 bg-pink-500 opacity-20 blur-[100px]" />
        <div className="absolute bottom-0 -right-4 size-96 bg-cyan-500 opacity-20 blur-[100px]" />

        <Routes>
          <Route path="/login" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/" element={<ChatPage />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
