import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import WatchPage from "./pages/WatchPage";
import HistoryPage from "./pages/HistoryPage";

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className='flex flex-col h-screen overflow-hidden bg-[#0f0f0f]'>
        <Header onMenuClick={() => setSidebarOpen((p) => !p)} />
        <div className='flex flex-1 overflow-hidden'>
          <Sidebar isOpen={sidebarOpen} />
          <main
            className={`flex-1 overflow-y-auto transition-all duration-200 ${
              sidebarOpen ? "ml-0" : "ml-0"
            }`}
          >
            <Routes>
              <Route
                path='/'
                element={<HomePage sidebarOpen={sidebarOpen} />}
              />
              <Route path='/search' element={<SearchPage />} />
              <Route path='/watch/:videoId' element={<WatchPage />} />
              <Route path='/history' element={<HistoryPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
