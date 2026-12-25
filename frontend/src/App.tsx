import { BrowserRouter as Router, Routes, Route } from "react-router";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ScrollToPlace from "./components/ScrollToPlace";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/login/LoginPage";
import NotFoundPage from "./pages/notFound/NotFoundPage";
import RegisterPage from "./pages/register/RegisterPage";
import SpacesPage from "./pages/spaces/SpacesPage";
import TermsPage from "./pages/terms/TermsPage";
import Reservation from "./pages/reservation/Reservation";
import EditProfile from "./pages/editProfile/EditProfile";
import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute, UnauthenticatedRoute } from "./auth/RouteGuards";
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToPlace />
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/espacios" element={<SpacesPage />} />
          <Route path="/login" element={<UnauthenticatedRoute element={<LoginPage />} />} />
          <Route path="/register" element={<UnauthenticatedRoute element={<RegisterPage />} />} />
          <Route path="/terminos" element={<TermsPage />} />
          <Route path="/reservation/:id" element={<ProtectedRoute element={<Reservation />} />} />
          <Route path="/editProfile/:id" element={<ProtectedRoute element={<EditProfile />} />} />
          <Route path="*" element={<NotFoundPage />} />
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
