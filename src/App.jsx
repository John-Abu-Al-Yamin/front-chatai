import { Route, Routes } from "react-router";
import { ChatWindow } from "./Pages/chat";

function App() {
  return (
    <Routes>
      <Route path="/" element={<h1 className="text-2xl font-bold">Hello, World!</h1>} />
      <Route path="/Chat" element={<ChatWindow />} />
    </Routes>
  );
}

export default App;
