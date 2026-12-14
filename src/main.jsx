import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router";

import "./i18n";
import App from "./App.jsx";
import {Toaster} from "sonner";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
);
