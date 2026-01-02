// Main App component with routing
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/Layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddNewChange from './pages/AddNewChange';
import EditChange from './pages/EditChange';
import ReviewQueue from './pages/ReviewQueue';
import MyTracker from './pages/MyTracker';
import AlertSubscription from './pages/AlertSubscription';
import ChangeDetail from './pages/ChangeDetail';
import HelpSupport from './pages/HelpSupport';

function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route
                path="/*"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Routes>
                                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                                <Route path="/dashboard" element={<Dashboard />} />
                                <Route path="/add-new-change" element={<AddNewChange />} />
                                <Route path="/review-queue" element={<ReviewQueue />} />
                                <Route path="/my-tracker" element={<MyTracker />} />
                                <Route path="/alert-subscription" element={<AlertSubscription />} />
                                <Route path="/changes/:id" element={<ChangeDetail />} />
                                <Route path="/edit-change/:id" element={<EditChange />} />
                                <Route path="/help" element={<HelpSupport />} />
                            </Routes>
                        </AppLayout>
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
}

export default App;
