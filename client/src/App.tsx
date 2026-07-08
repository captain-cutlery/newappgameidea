import { HashRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Host from "./pages/Host";
import Join from "./pages/Join";
import { RoomProvider } from "./state/RoomContext";

export default function App() {
  return (
    <RoomProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/host" element={<Host />} />
          <Route path="/join" element={<Join />} />
        </Routes>
      </HashRouter>
    </RoomProvider>
  );
}
