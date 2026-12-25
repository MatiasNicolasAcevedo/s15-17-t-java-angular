import { BrowserRouter as Router, Routes, Route } from "react-router";
import Navbar from "./components/NavBar";
import Footer from "./components/Footer";
import Dashboard from "./pages/dashboard/Dashboard";
import Index from "./pages/index/Index";
import { Login } from "./pages/login/Login";
import Register from "./pages/register/Register";
import Reservation from "./pages/reservation/Reservation";
import EditProfile from "./pages/editProfile/EditProfile";
import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute, UnauthenticatedRoute } from "./auth/RouteGuards";
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} />} />
          <Route path="/login" element={<UnauthenticatedRoute element={<Login />} />} />
          <Route path="/register" element={<UnauthenticatedRoute element={<Register />} />} />
          <Route path="/reservation/:id" element={<ProtectedRoute element={<Reservation />} />} />
          <Route path="/editProfile/:id" element={<ProtectedRoute element={<EditProfile />} />} />
        </Routes>
        <Footer />
        <ToastContainer 
          position="bottom-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
