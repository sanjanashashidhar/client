import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/context/AuthContext';
import { ThemeProvider } from './components/context/ThemeContext';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/layout/PrivateRoute';
import ScrollToTop from './components/common/ScrollToTop';
import Landing from './components/pages/Landing';
import Login from './components/pages/Login';
import Register from './components/pages/Register';
import Destinations from './components/pages/Destinations';
import DestinationDetail from './components/pages/DestinationDetail';
import Itineraries from './components/pages/Itineraries';
import ItineraryDetail from './components/pages/ItineraryDetail';
import CreateItinerary from './components/pages/CreateItinerary';
import MyItineraries from './components/pages/MyItineraries';
import Favorites from './components/pages/Favorites';
import Profile from './components/pages/Profile';
import Groups from './components/pages/Groups';
import GroupDetail from './components/pages/GroupDetail';
import AdminDashboard from './components/pages/AdminDashboard';
import CreateDestination from './components/pages/CreateDestination';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Landing />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="destinations" element={<Destinations />} />
              <Route path="destinations/:id" element={<DestinationDetail />} />
              <Route path="itineraries" element={<Itineraries />} />
              <Route path="itineraries/:id" element={<ItineraryDetail />} />
              <Route path="groups" element={<Groups />} />
              <Route path="groups/:id" element={<GroupDetail />} />
              
              {/* Protected Routes */}
              <Route
                path="create-itinerary"
                element={
                  <PrivateRoute>
                    <CreateItinerary />
                  </PrivateRoute>
                }
              />
              <Route
                path="my-itineraries"
                element={
                  <PrivateRoute>
                    <MyItineraries />
                  </PrivateRoute>
                }
              />
              <Route
                path="favorites"
                element={
                  <PrivateRoute>
                    <Favorites />
                  </PrivateRoute>
                }
              />
              <Route
                path="profile"
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                }
              />
              
              {/* Admin Routes */}
              <Route
                path="admin"
                element={
                  <PrivateRoute adminOnly>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="admin/create-destination"
                element={
                  <PrivateRoute adminOnly>
                    <CreateDestination />
                  </PrivateRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
