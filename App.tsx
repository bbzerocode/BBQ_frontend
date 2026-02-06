import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Monitor from './pages/Monitor';
import Ordering from './pages/Ordering';
import { HistoryBills, BillDetail } from './pages/Bills';
import { FinanceStats } from './pages/Finance';
import Management from './pages/Management';
import ManualEntry from './pages/ManualEntry';
import Accounts from './pages/Accounts';
import InitAccounts from './pages/InitAccounts';
import DishManager from './pages/DishManager';
import DishForm from './pages/DishForm';
import TableManager from './pages/TableManager';
import TableForm from './pages/TableForm';
import DishStats from './pages/DishStats';
import Transactions from './pages/Transactions';
import DailyRevenue from './pages/DailyRevenue';
import BottomNav from './components/BottomNav';

const App: React.FC = () => {
  return (
    <Router>
      <div className="font-sans antialiased text-white bg-dark-bg min-h-screen">
        <Routes>
          <Route path="/" element={<><Monitor /><BottomNav /></>} />
          <Route path="/ordering" element={<><Ordering /><BottomNav /></>} />
          <Route path="/bills" element={<><HistoryBills /><BottomNav /></>} />
          <Route path="/bill-detail" element={<><BillDetail /><BottomNav /></>} />
          <Route path="/finance" element={<><FinanceStats /><BottomNav /></>} />
          <Route path="/mine" element={<><Management /><BottomNav /></>} />
          
          {/* Management Routes */}
          <Route path="/manual-entry" element={<ManualEntry />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/init-accounts" element={<InitAccounts />} />
          <Route path="/manage-dishes" element={<DishManager />} />
          <Route path="/add-dish" element={<DishForm />} />
          <Route path="/manage-tables" element={<TableManager />} />
          <Route path="/add-table" element={<TableForm />} />
          <Route path="/dish-stats" element={<DishStats />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/daily-revenue" element={<DailyRevenue />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;