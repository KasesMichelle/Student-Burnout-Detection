import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";

import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import Assessment from "./pages/assessment";

function App() {
  const [dark, setDark] = useState(false);

  return (
    <div style={{ background: dark ? "#111827" : "#f0f2ff", minHeight: "100vh", transition: "0.3s" }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard dark={dark} />} />
          <Route path="/assessment" element={<Assessment dark={dark} />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;