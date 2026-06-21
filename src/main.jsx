import React from "react";
import { createRoot } from "react-dom/client";
import TikkaCornerSite from "../TikkaCorner.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TikkaCornerSite />
  </React.StrictMode>
);
