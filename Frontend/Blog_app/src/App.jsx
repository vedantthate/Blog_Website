import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import AppNavbar from "./components/Navbar";
import Home from "./pages/Home";
import Footer from "./components/Footer";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Terms from "./pages/TermsOfServices";

import Register from "./pages/account/Register";
import Login from "./pages/account/Login";
import Profile from "./pages/account/Profile";
import ForgotPassword from "./pages/account/ForgotPassword";
import UserBlogPage from "./pages/account/UserBlogsPage"

import ShowAllBlogs from "./pages/inside/ShowAllBlogs";
import CreateBlog from "./pages/inside/CreateBlog";
import UserProfile from "./pages/inside/UserProfile";
import BlogViewPage from './pages/inside/BlogViewPage';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppNavbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/term-of-service" element={<Terms />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/user/:userId" element={<UserProfile />} />
        <Route path="/profile/my-blogs" element={<UserBlogPage />} />

        <Route path="/showallblogs" element={<ShowAllBlogs />} />
        <Route path="/create-blog" element={<CreateBlog />} />
        

      <Route path="/blog/:blogUid" element={<BlogViewPage />} />
      </Routes>
      <Footer />


    </BrowserRouter>
  );
}

export default App;
