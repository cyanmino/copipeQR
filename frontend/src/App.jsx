import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import TransferView from "./pages/TransferView.jsx";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/t/:value" element={<TransferView />} />
      </Routes>
    </div>
  );
}

export default App;
