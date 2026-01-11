import { Routes, Route, Navigate } from 'react-router-dom';
import { useConnectionStore } from './stores/connectionStore';
import Layout from './components/Layout';
import ConnectionPage from './pages/ConnectionPage';
import DashboardPage from './pages/DashboardPage';
import NamespacesPage from './pages/NamespacesPage';
import TablesPage from './pages/TablesPage';
import TableDetailPage from './pages/TableDetailPage';
import DataBrowserPage from './pages/DataBrowserPage';
import RegionsPage from './pages/RegionsPage';
import SnapshotsPage from './pages/SnapshotsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  const { isConnected } = useConnectionStore();

  return (
    <Routes>
      <Route path="/connect" element={<ConnectionPage />} />
      <Route
        path="/*"
        element={
          isConnected ? (
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/namespaces" element={<NamespacesPage />} />
                <Route path="/tables" element={<TablesPage />} />
                <Route path="/tables/:namespace/:name" element={<TableDetailPage />} />
                <Route path="/tables/:namespace/:name/data" element={<DataBrowserPage />} />
                <Route path="/regions" element={<RegionsPage />} />
                <Route path="/snapshots" element={<SnapshotsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/connect" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
