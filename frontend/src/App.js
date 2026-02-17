import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import UploadDataset from './pages/UploadDataset';
import EDA from './pages/EDA';
import ModelTraining from './pages/ModelTraining';
import Predictions from './pages/Predictions';
import Insights from './pages/Insights';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <div className="flex">
          <Sidebar />
          <main className="ml-64 min-h-screen bg-slate-50 flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<UploadDataset />} />
              <Route path="/eda" element={<EDA />} />
              <Route path="/train" element={<ModelTraining />} />
              <Route path="/predict" element={<Predictions />} />
              <Route path="/insights" element={<Insights />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;
