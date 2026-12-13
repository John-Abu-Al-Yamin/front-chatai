import { Route, Routes } from "react-router";
import { ChatWindow } from "./Pages/chat";
import Menu from "./Pages/menu/Menu";
import Home from "./Pages/home/Home";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Chat" element={<ChatWindow />} />
      <Route path="/Menu" element={<Menu />} />
    </Routes>
  );
}

export default App;
