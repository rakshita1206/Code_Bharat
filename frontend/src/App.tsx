
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Consent from './pages/Consent';
import Erasure from './pages/Erasure';
import Breach from './pages/Breach';
import AuditLogs from './pages/AuditLogs';

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/consent" element={<Consent />} />
            <Route path="/erasure" element={<Erasure />} />
            <Route path="/breach" element={<Breach />} />
            <Route path="/audit-logs" element={<AuditLogs />} />

            <Route
              path="*"
              element={
                <div className="bg-white rounded-xl p-8">
                  <h2 className="text-xl font-semibold">
                    Page Not Found
                  </h2>
                  <p className="text-slate-500 mt-2">
                    The requested page does not exist.
                  </p>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
