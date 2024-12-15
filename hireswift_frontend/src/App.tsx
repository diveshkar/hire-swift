import React, { Suspense } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { ToastProvider } from "./contexts/ToastContext";
import { TokenProvider } from "./contexts/TokenContext";
import { CommonProvider } from "./contexts/commonContext";
import { Spinner } from "./resuse/spinner";
import PostTask from "./components/user/PostTask";
import ViewTask from "./components/user/ViewTask";
import ProviderDashBoard from "./components/provider/ProviderDashBoard";
import ProviderTask from "./components/provider/ProviderTask";
import ProtectedRoute from "./common/ProtectedRoutes";
import { ROLE_TYPES } from "./enums/roleEnums";
import ProviderQuestionPage from "./components/provider/ProviderQuestionPage";
import UserTaskDetails from "./components/user/UserTaskDetails";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import TaskDetail from "./components/provider/TaskDetail";
import UserProfile from "./components/common/UserProfile";

const App: React.FC = () => {
  return (
    <TokenProvider>
      <CommonProvider>
        <ToastProvider>
          <Router>
            <Suspense fallback={<Spinner />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/provider-eligible" element={<ProviderQuestionPage />} />

                {/* Role-Based Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={[ROLE_TYPES.PROVIDER]} />}>
                  <Route path="/provider-dashboard" element={<ProviderDashBoard />} />
                  <Route path="/provider-task" element={<ProviderTask />} />
                  <Route path="/task/:taskId" element={<TaskDetail />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={[ROLE_TYPES.USER]} />}>
                  <Route path="/postTask" element={<PostTask />} />
                  <Route path="/viewTask" element={<ViewTask />} />
                  <Route path="/viewTask/:id" element={<UserTaskDetails />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={[ROLE_TYPES.PROVIDER, ROLE_TYPES.USER]} />}>
                  {/* <Route path="/task/:taskId" element={<TaskDetail />} /> */}
                  <Route path="/userProfile" element={<UserProfile />} />
                </Route>

                {/* Unauthorized Page */}
                <Route path="/unauthorized" element={<h2>Access Denied</h2>} />
              </Routes>
            </Suspense>
          </Router>
        </ToastProvider>
      </CommonProvider>
    </TokenProvider>
  );
};

export default App;
