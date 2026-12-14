import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Route, Routes } from "react-router";
import { ChatWindow } from "./Pages/chat";
import Menu from "./Pages/menu/Menu";
import Home from "./Pages/home/Home";

function App() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.title = t("meta.title");

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", t("meta.description"));
    }
  }, [t, i18n.language]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Chat" element={<ChatWindow />} />
      <Route path="/Menu" element={<Menu />} />
    </Routes>
  );
}

export default App;
