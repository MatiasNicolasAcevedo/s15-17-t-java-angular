import { BrowserRouter as Router, Routes, Route } from "react-router";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ScrollToPlace from "./components/ScrollToPlace";
import AdminPage from "./pages/admin/AdminPage";
import EditSpacePage from "./pages/admin/EditSpacePage";
import NewSpacePage from "./pages/admin/NewSpacePage";
import BookPage from "./pages/book/BookPage";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/login/LoginPage";
import NotFoundPage from "./pages/notFound/NotFoundPage";
import PassPage from "./pages/pass/PassPage";
import ProfilePage from "./pages/profile/ProfilePage";
import RegisterPage from "./pages/register/RegisterPage";
import ReservationsPage from "./pages/reservations/ReservationsPage";
import SpacePage from "./pages/space/SpacePage";
import SpacesPage from "./pages/spaces/SpacesPage";
import TermsPage from "./pages/terms/TermsPage";
import { AuthProvider } from "./auth/AuthProvider";
import { AdminRoute, ProtectedRoute, UnauthenticatedRoute } from "./auth/RouteGuards";

function App() {
  return (
    <AuthProvider>
      {/* Without transitions, a checkbox or list tied to the address changes at once */}
      <Router basename={import.meta.env.BASE_URL} useTransitions={false}>
        <ScrollToPlace />
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/espacios" element={<SpacesPage />} />
          <Route path="/login" element={<UnauthenticatedRoute element={<LoginPage />} />} />
          <Route path="/register" element={<UnauthenticatedRoute element={<RegisterPage />} />} />
          <Route path="/terminos" element={<TermsPage />} />
          <Route path="/espacios/:id" element={<SpacePage />} />
          <Route path="/espacios/:id/reservar" element={<ProtectedRoute element={<BookPage />} />} />
          <Route path="/reservas/:code" element={<ProtectedRoute element={<PassPage />} />} />
          <Route path="/reservas" element={<ProtectedRoute element={<ReservationsPage />} />} />
          <Route path="/perfil" element={<ProtectedRoute element={<ProfilePage />} />} />
          <Route path="/admin" element={<AdminRoute element={<AdminPage />} />} />
          <Route path="/admin/espacios/nuevo" element={<AdminRoute element={<NewSpacePage />} />} />
          <Route path="/admin/espacios/:id" element={<AdminRoute element={<EditSpacePage />} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Footer />
      </Router>
    </AuthProvider>
  );
}

export default App;
