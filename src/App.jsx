import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";

// Layout Components
import Nav from "./components/common/Nav";
import Footer from "./components/common/Footer";
import ScrollToTop from "./components/common/ScrollToTop";
import WhatsApp from "./pages/WhatsApp";

// Pages (Lazy Loaded for Scalability/Performance)
const Home = lazy(() => import("./pages/Home"));
const BookCart = lazy(() => import("./components/home/BookCart"));
const About = lazy(() => import("./pages/info/About"));
const Blog = lazy(() => import("./pages/blogs/Blog"));
const BlogDetail = lazy(() => import("./pages/blogs/BlogDetail"));
const Contact = lazy(() => import("./pages/info/Contact"));
const Profile = lazy(() => import("./pages/auth/Profile"));
const Terms = lazy(() => import("./pages/legal/Terms"));
const Privacy = lazy(() => import("./pages/legal/Privacy"));
const Refund = lazy(() => import("./pages/legal/Refund"));
const Shipping = lazy(() => import("./pages/legal/Shipping"));
const WorkshopsPage = lazy(() => import("./pages/workshops/WorkshopsPage"));
const WorkshopDetail = lazy(() => import("./pages/workshops/WorkshopDetail"));
const RecipesPage = lazy(() => import("./pages/recipes/RecipesPage"));
const RecipeDetailPage = lazy(() => import("./pages/recipes/RecipeDetailPage"));
const OurTeam = lazy(() => import("./pages/info/OurTeam"));
const FAQ = lazy(() => import("./pages/info/FAQ"));
const Donation = lazy(() => import("./pages/Donation"));
const VolunteerPage = lazy(() => import("./pages/VolunteerPage"));
const Products = lazy(() => import("./pages/products/Products"));
const ProductDetail = lazy(() => import("./pages/products/ProductDetail"));
const EBookDetail = lazy(() => import("./pages/products/EBookDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout =lazy(()=> import("./pages/Checkout"))
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
const Events = lazy(() => import("./pages/events/Events"));
const EventDetail = lazy(() => import("./pages/events/EventDetail"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const MyEnrollments = lazy(() => import("./pages/MyEnrollments"));
const Orders = lazy(() => import("./pages/Orders"));
const Appointment = lazy(() => import("./components/home/AppointmentBooking"));
const ProgramDetail = lazy(() => import("./pages/ProgramDetail"));
const Programs = lazy(() => import("./pages/Programs"));
const Courses= lazy(()=> import("./pages/Courses"))
const CourseDetail= lazy(()=> import("./pages/CourseDetail"));
const StudentExam= lazy(()=> import("./pages/student/ExamPage"))
const AttemptExam= lazy(()=> import("./pages/student/ExamAttemptPage"))
const MyResults = lazy(()=>import("./pages/student/ExamResultPage"))
const DetailedAttemptPage = lazy(()=>import("./pages/student/DetailedAttemptPage"))
const LmsCourses = lazy(()=>import("./pages/LmsCourses"))
const LMSCourseDetail = lazy(()=>import("./pages/LMSCourseDetail"))
const Diseases = lazy(() => import("./pages/Diseases"));
const DiseasePage = lazy(() => import("./pages/DiseasePage"));
const Gallery = lazy(() => import("./pages/Gallery"));
const SessionCourse = lazy(() => import("./pages/SessionCourse.jsx"));
const ReportCourse = lazy(() => import("./pages/ReportCourse.jsx"));

// Admin Pages
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminNotFound = lazy(() => import("./pages/admin/AdminNotFound"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminBlogs = lazy(() => import("./pages/admin/AdminBlogs"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));
const AdminTeam = lazy(() => import("./pages/admin/AdminTeam"));
const AdminPersonalSessions = lazy(() => import("./pages/admin/AdminPersonalSessions"));
const AdminTutorSlots = lazy(() => import("./pages/admin/AdminTutorSlots"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminRecipes = lazy(() => import("./pages/admin/AdminRecipes"));
const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
const AdminDonations = lazy(() => import("./pages/admin/AdminDonations"));
const AdminNewsletter = lazy(() => import("./pages/admin/AdminNewsletter"));
const AdminEnrollments = lazy(() => import("./pages/admin/AdminEnrollments"));
const AdminAppointments = lazy(() => import("./pages/admin/AdminAppointments"));
const AdminPrograms = lazy(() => import("./pages/admin/AdminPrograms"));
const AdminProgramForm = lazy(() => import("./pages/admin/AdminProgramForm"));
const AdminVideoLibrary = lazy(() => import("./pages/admin/AdminVideoLibrary"));
const AdminPdfLibrary = lazy(() => import("./pages/admin/AdminPdfLibrary"));
const Admingstmaster=lazy(()=> import("./pages/admin/AdminGstMaster"));
const AdminExams = lazy(() => import("./pages/admin/AdminExams"));
const AdminQuestion = lazy(() => import("./pages/admin/AdminQuestion"));
const AdminResult = lazy(() => import("./pages/admin/AdminResult"));
const AdminAttemptExam = lazy(() => import("./pages/admin/AdminAttemptExam"));
const AdminDiseases = lazy(() => import("./pages/admin/AdminDiseases"));
const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
const AdminLocations = lazy(() => import("./pages/admin/AdminLocations.jsx"));
const AdminStaff = lazy(() => import("./pages/admin/AdminStaff"));
const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
const AdminRoles = lazy(() => import("./pages/admin/AdminRoles"));
const AdminSessionCourseTitle = lazy(() => import("./pages/admin/AdminSessionCourseTitle"));
const AdminEBooks = lazy(() => import("./pages/admin/AdminEBooks"));
const AdminEBookForm = lazy(() => import("./pages/admin/AdminEBookForm"));
const AdminComboOffers = lazy(() => import("./pages/admin/AdminComboOffers"));
const AdminComboForm = lazy(() => import("./pages/admin/AdminComboForm"));
const AdminSessionRegistrations = lazy(() => import("./pages/admin/AdminSessionRegistrations"));



import AdminRoute from "./components/common/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import MainLayout from "./components/common/MainLayout";

// Loading Component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="w-12 h-12 border-4 border-green-900 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

import { Toaster } from "react-hot-toast";
import ExamResultPage from "./pages/student/ExamResultPage";



function App() {
  return (
    <>
      <Toaster position="top-center" />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Customer Routes with Main Layout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/books" element={<BookCart />} />
            <Route path="/workshops" element={<WorkshopsPage />} />
            <Route path="/workshops/:slug" element={<WorkshopDetail />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:slug" element={<EventDetail />} />
            <Route path="/recipes" element={<RecipesPage />} />
            <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:identifier" element={<ProductDetail />} />
            <Route path="/ebooks/:slug" element={<EBookDetail />} />
            <Route path="/blog" element={<Blog isPage={true} />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/our-team" element={<OurTeam />} />
            <Route path="/faq" element={<FAQ isPage={true} />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/my-enrollments" element={<MyEnrollments />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/refund" element={<Refund />} />
            <Route path="/Shipping" element={<Shipping />} />
            <Route path="/donation" element={<Donation />} />
            <Route path="/volunteer" element={<VolunteerPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/checkout-success" element={<CheckoutSuccess />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/appointment" element={<Appointment />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/programs/:slug" element={<ProgramDetail />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/exams" element={<StudentExam /> } />
            <Route path="/exam/:examId" element={<AttemptExam /> } />
            <Route path="/my-results" element={<ExamResultPage />} />
            <Route path="/attempt/:attemptId" element={<DetailedAttemptPage />} />
            <Route path="/lms-courses" element={<LmsCourses />} />
            <Route path="/lms-courses/:slug" element={<LMSCourseDetail />} />
            <Route path="/diseases" element={<Diseases />} />
            <Route path="/diseases/:slug" element={<DiseasePage />} />
            <Route path="/gallery" element={<Gallery />} />
           
          </Route>
          
          <Route path="/nds-live-workshop" element={<SessionCourse />} />
          <Route path="/free-nds-health-report" element={<ReportCourse />} />

          
          {/* Admin Login - Standalone */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin Routes (Standalone Layout) */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<Dashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/staff" element={<AdminStaff />} />
              <Route path="/admin/customers" element={<AdminCustomers />} />
              <Route path="/admin/blogs" element={<AdminBlogs />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/events" element={<AdminEvents />} />
              <Route path="/admin/reviews" element={<AdminReviews />} />
              <Route path="/admin/team" element={<AdminTeam />} />
              <Route path="/admin/personal-sessions" element={<AdminPersonalSessions />} />
              <Route path="/admin/tutor-slots" element={<AdminTutorSlots />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/recipes" element={<AdminRecipes />} />
              <Route path="/admin/contacts" element={< AdminContacts />} />
              <Route path="/admin/donations" element={<AdminDonations />} />
              <Route path="/admin/newsletter" element={< AdminNewsletter />} />
              <Route path="/admin/enrollments" element={<AdminEnrollments />} />
              <Route path="/admin/appointments" element={<AdminAppointments />} />
              <Route path="/admin/programs" element={<AdminPrograms />} />
              <Route path="/admin/programs/create" element={<AdminProgramForm />} />
              <Route path="/admin/programs/edit/:id" element={<AdminProgramForm />} />
              <Route path="/admin/video-library" element={<AdminVideoLibrary />} />
              <Route path="/admin/pdf-library" element={<AdminPdfLibrary />} />
              <Route path="/admin/ebooks" element={<AdminEBooks />} />
              <Route path="/admin/ebooks/create" element={<AdminEBookForm />} />
              <Route path="/admin/ebooks/edit/:id" element={<AdminEBookForm />} />
              <Route path="/admin/combos" element={<AdminComboOffers />} />
              <Route path="/admin/combos/create" element={<AdminComboForm />} />
              <Route path="/admin/combos/edit/:id" element={<AdminComboForm />} />
              <Route path="/admin/session-registrations" element={<AdminSessionRegistrations />} />
              <Route path="/admin/workshop-details" element={<AdminSessionCourseTitle />} />
              <Route path="/admin/gst-master" element={<Admingstmaster />} />
              <Route path="/admin/exams" element={<AdminExams />} />
              <Route path="/admin/question" element={<AdminQuestion />} />
              <Route path="/admin/result" element={<AdminResult />} />
              <Route path="/admin/attemptExam" element={<AdminAttemptExam />} />
               <Route path="/admin/diseases" element={<AdminDiseases />} />
               <Route path="/admin/gallery" element={<AdminGallery />} />
               <Route path="/admin/locations" element={<AdminLocations />} />
                <Route path="/admin/payments" element={<AdminPayments />} />
                <Route path="/admin/roles" element={<AdminRoles />} />
                <Route path="/admin/workshop-details" element={<AdminSessionCourseTitle />} />
              


              {/* Add more admin routes here */}
              <Route path="/admin/*" element={<AdminNotFound />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default App;



// // import React, { Suspense, lazy } from "react";
// // import { Routes, Route } from "react-router-dom";

// // // Layout Components
// // import Nav from "./components/common/Nav";
// // import Footer from "./components/common/Footer";
// // import ScrollToTop from "./components/common/ScrollToTop";
// // import WhatsApp from "./pages/WhatsApp";

// // // Pages (Lazy Loaded for Scalability/Performance)
// // const Home = lazy(() => import("./pages/Home"));
// // const BookCart = lazy(() => import("./components/home/BookCart"));
// // const About = lazy(() => import("./pages/info/About"));
// // const Blog = lazy(() => import("./pages/blogs/Blog"));
// // const BlogDetail = lazy(() => import("./pages/blogs/BlogDetail"));
// // const Contact = lazy(() => import("./pages/info/Contact"));
// // const Profile = lazy(() => import("./pages/auth/Profile"));
// // const Terms = lazy(() => import("./pages/legal/Terms"));
// // const Privacy = lazy(() => import("./pages/legal/Privacy"));
// // const Refund = lazy(() => import("./pages/legal/Refund"));
// // const Shipping = lazy(() => import("./pages/legal/Shipping"));
// // const WorkshopsPage = lazy(() => import("./pages/workshops/WorkshopsPage"));
// // const WorkshopDetail = lazy(() => import("./pages/workshops/WorkshopDetail"));
// // const RecipesPage = lazy(() => import("./pages/recipes/RecipesPage"));
// // const RecipeDetailPage = lazy(() => import("./pages/recipes/RecipeDetailPage"));
// // const OurTeam = lazy(() => import("./pages/info/OurTeam"));
// // const FAQ = lazy(() => import("./pages/info/FAQ"));
// // const Donation = lazy(() => import("./pages/Donation"));
// // const VolunteerPage = lazy(() => import("./pages/VolunteerPage"));
// // const Products = lazy(() => import("./pages/products/Products"));
// // const ProductDetail = lazy(() => import("./pages/products/ProductDetail"));
// // const Cart = lazy(() => import("./pages/Cart"));
// // const Checkout =lazy(()=> import("./pages/Checkout"))
// // const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
// // const Events = lazy(() => import("./pages/events/Events"));
// // const EventDetail = lazy(() => import("./pages/events/EventDetail"));
// // const Wishlist = lazy(() => import("./pages/Wishlist"));
// // const MyEnrollments = lazy(() => import("./pages/MyEnrollments"));
// // const Orders = lazy(() => import("./pages/Orders"));
// // const Appointment = lazy(() => import("./components/home/AppointmentBooking"));
// // const ProgramDetail = lazy(() => import("./pages/ProgramDetail"));
// // const Programs = lazy(() => import("./pages/Programs"));
// // const Courses= lazy(()=> import("./pages/Courses"))
// // const CourseDetail= lazy(()=> import("./pages/CourseDetail"));
// // const StudentExam= lazy(()=> import("./pages/student/ExamPage"))
// // const AttemptExam= lazy(()=> import("./pages/student/ExamAttemptPage"))
// // const MyResults = lazy(()=>import("./pages/student/ExamResultPage"))
// // const DetailedAttemptPage = lazy(()=>import("./pages/student/DetailedAttemptPage"))
// // const LmsCourses = lazy(()=>import("./pages/LmsCourses"))
// // const LMSCourseDetail = lazy(()=>import("./pages/LMSCourseDetail"))
// // const Diseases = lazy(() => import("./pages/Diseases"));
// // const DiseasePage = lazy(() => import("./pages/DiseasePage"));
// // const Gallery = lazy(() => import("./pages/Gallery"));
// // const SessionCourse = lazy(() => import("./pages/SessionCourse.jsx"));

// // // Admin Pages
// // const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
// // const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
// // const AdminNotFound = lazy(() => import("./pages/admin/AdminNotFound"));
// // const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
// // const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
// // const AdminBlogs = lazy(() => import("./pages/admin/AdminBlogs"));
// // const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
// // const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
// // const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
// // const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));
// // const AdminTeam = lazy(() => import("./pages/admin/AdminTeam"));
// // const AdminPersonalSessions = lazy(() => import("./pages/admin/AdminPersonalSessions"));
// // const AdminTutorSlots = lazy(() => import("./pages/admin/AdminTutorSlots"));
// // const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
// // const AdminRecipes = lazy(() => import("./pages/admin/AdminRecipes"));
// // const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
// // const AdminDonations = lazy(() => import("./pages/admin/AdminDonations"));
// // const AdminNewsletter = lazy(() => import("./pages/admin/AdminNewsletter"));
// // const AdminEnrollments = lazy(() => import("./pages/admin/AdminEnrollments"));
// // const AdminAppointments = lazy(() => import("./pages/admin/AdminAppointments"));
// // const AdminPrograms = lazy(() => import("./pages/admin/AdminPrograms"));
// // const AdminProgramForm = lazy(() => import("./pages/admin/AdminProgramForm"));
// // const AdminVideoLibrary = lazy(() => import("./pages/admin/AdminVideoLibrary"));
// // const AdminPdfLibrary = lazy(() => import("./pages/admin/AdminPdfLibrary"));
// // const Admingstmaster=lazy(()=> import("./pages/admin/AdminGstMaster"));
// // const AdminExams = lazy(() => import("./pages/admin/AdminExams"));
// // const AdminQuestion = lazy(() => import("./pages/admin/AdminQuestion"));
// // const AdminResult = lazy(() => import("./pages/admin/AdminResult"));
// // const AdminAttemptExam = lazy(() => import("./pages/admin/AdminAttemptExam"));
// // const AdminDiseases = lazy(() => import("./pages/admin/AdminDiseases"));
// // const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
// // const AdminLocations = lazy(() => import("./pages/admin/AdminLocations.jsx"));
// // const AdminStaff = lazy(() => import("./pages/admin/AdminStaff"));
// // const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
// // const AdminRoles = lazy(() => import("./pages/admin/AdminRoles"));



// // import AdminRoute from "./components/common/AdminRoute";
// // import AdminLayout from "./components/admin/AdminLayout";
// // import MainLayout from "./components/common/MainLayout";

// // // Loading Component
// // const PageLoader = () => (
// //   <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //     <div className="w-12 h-12 border-4 border-green-900 border-t-transparent rounded-full animate-spin"></div>
// //   </div>
// // );

// // import { Toaster } from "react-hot-toast";
// // import ExamResultPage from "./pages/student/ExamResultPage";



// // function App() {
// //   return (
// //     <>
// //       <Toaster position="top-center" />
// //       <Suspense fallback={<PageLoader />}>
// //         <Routes>
// //           {/* Customer Routes with Main Layout */}
// //           <Route element={<MainLayout />}>
// //             <Route path="/" element={<Home />} />
// //             <Route path="/about" element={<About />} />
// //             <Route path="/books" element={<BookCart />} />
// //             <Route path="/workshops" element={<WorkshopsPage />} />
// //             <Route path="/workshops/:slug" element={<WorkshopDetail />} />
// //             <Route path="/events" element={<Events />} />
// //             <Route path="/events/:slug" element={<EventDetail />} />
// //             <Route path="/recipes" element={<RecipesPage />} />
// //             <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
// //             <Route path="/products" element={<Products />} />
// //             <Route path="/products/:identifier" element={<ProductDetail />} />
// //             <Route path="/blog" element={<Blog isPage={true} />} />
// //             <Route path="/blog/:slug" element={<BlogDetail />} />
// //             <Route path="/contact" element={<Contact />} />
// //             <Route path="/our-team" element={<OurTeam />} />
// //             <Route path="/faq" element={<FAQ isPage={true} />} />
// //             <Route path="/profile" element={<Profile />} />
// //             <Route path="/wishlist" element={<Wishlist />} />
// //             <Route path="/my-enrollments" element={<MyEnrollments />} />
// //             <Route path="/terms" element={<Terms />} />
// //             <Route path="/privacy" element={<Privacy />} />
// //             <Route path="/refund" element={<Refund />} />
// //             <Route path="/Shipping" element={<Shipping />} />
// //             <Route path="/donation" element={<Donation />} />
// //             <Route path="/volunteer" element={<VolunteerPage />} />
// //             <Route path="/cart" element={<Cart />} />
// //             <Route path="/checkout" element={<Checkout />} />
// //             <Route path="/checkout-success" element={<CheckoutSuccess />} />
// //             <Route path="/orders" element={<Orders />} />
// //             <Route path="/appointment" element={<Appointment />} />
// //             <Route path="/programs" element={<Programs />} />
// //             <Route path="/programs/:slug" element={<ProgramDetail />} />
// //             <Route path="/courses" element={<Courses />} />
// //             <Route path="/course/:id" element={<CourseDetail />} />
// //             <Route path="/exams" element={<StudentExam /> } />
// //             <Route path="/exam/:examId" element={<AttemptExam /> } />
// //             <Route path="/my-results" element={<ExamResultPage />} />
// //             <Route path="/attempt/:attemptId" element={<DetailedAttemptPage />} />
// //             <Route path="/lms-courses" element={<LmsCourses />} />
// //             <Route path="/lms-courses/:slug" element={<LMSCourseDetail />} />
// //             <Route path="/diseases" element={<Diseases />} />
// //             <Route path="/diseases/:slug" element={<DiseasePage />} />
// //             <Route path="/gallery" element={<Gallery />} />

// //           </Route>

// //           <Route path="/session-course" element={<SessionCourse />} />

// //           {/* Admin Login - Standalone */}
// //           <Route path="/admin/login" element={<AdminLogin />} />

// //           {/* Admin Routes (Standalone Layout) */}
// //           <Route element={<AdminRoute />}>
// //             <Route element={<AdminLayout />}>
// //               <Route path="/admin" element={<Dashboard />} />
// //               <Route path="/admin/products" element={<AdminProducts />} />
// //               <Route path="/admin/staff" element={<AdminStaff />} />
// //               <Route path="/admin/customers" element={<AdminCustomers />} />
// //               <Route path="/admin/blogs" element={<AdminBlogs />} />
// //               <Route path="/admin/orders" element={<AdminOrders />} />
// //               <Route path="/admin/courses" element={<AdminCourses />} />
// //               <Route path="/admin/events" element={<AdminEvents />} />
// //               <Route path="/admin/reviews" element={<AdminReviews />} />
// //               <Route path="/admin/team" element={<AdminTeam />} />
// //               <Route path="/admin/personal-sessions" element={<AdminPersonalSessions />} />
// //               <Route path="/admin/tutor-slots" element={<AdminTutorSlots />} />
// //               <Route path="/admin/categories" element={<AdminCategories />} />
// //               <Route path="/admin/recipes" element={<AdminRecipes />} />
// //               <Route path="/admin/contacts" element={< AdminContacts />} />
// //               <Route path="/admin/donations" element={<AdminDonations />} />
// //               <Route path="/admin/newsletter" element={< AdminNewsletter />} />
// //               <Route path="/admin/enrollments" element={<AdminEnrollments />} />
// //               <Route path="/admin/appointments" element={<AdminAppointments />} />
// //               <Route path="/admin/programs" element={<AdminPrograms />} />
// //               <Route path="/admin/programs/create" element={<AdminProgramForm />} />
// //               <Route path="/admin/programs/edit/:id" element={<AdminProgramForm />} />
// //               <Route path="/admin/video-library" element={<AdminVideoLibrary />} />
// //               <Route path="/admin/pdf-library" element={<AdminPdfLibrary />} />
// //               <Route path="/admin/gst-master" element={<Admingstmaster />} />
// //               <Route path="/admin/exams" element={<AdminExams />} />
// //               <Route path="/admin/question" element={<AdminQuestion />} />
// //               <Route path="/admin/result" element={<AdminResult />} />
// //               <Route path="/admin/attemptExam" element={<AdminAttemptExam />} />
// //                <Route path="/admin/diseases" element={<AdminDiseases />} />
// //                <Route path="/admin/gallery" element={<AdminGallery />} />
// //                <Route path="/admin/locations" element={<AdminLocations />} />
// //                 <Route path="/admin/payments" element={<AdminPayments />} />
// //                 <Route path="/admin/roles" element={<AdminRoles />} />



// //               {/* Add more admin routes here */}
// //               <Route path="/admin/*" element={<AdminNotFound />} />
// //             </Route>
// //           </Route>
// //         </Routes>
// //       </Suspense>
// //     </>
// //   );
// // }

// // export default App;


// import React, { Suspense, lazy } from "react";
// import { Routes, Route } from "react-router-dom";

// // Layout Components
// import Nav from "./components/common/Nav";
// import Footer from "./components/common/Footer";
// import ScrollToTop from "./components/common/ScrollToTop";
// import WhatsApp from "./pages/WhatsApp";

// // Pages (Lazy Loaded for Scalability/Performance)
// const Home = lazy(() => import("./pages/Home"));
// const BookCart = lazy(() => import("./components/home/BookCart"));
// const About = lazy(() => import("./pages/info/About"));
// const Blog = lazy(() => import("./pages/blogs/Blog"));
// const BlogDetail = lazy(() => import("./pages/blogs/BlogDetail"));
// const Contact = lazy(() => import("./pages/info/Contact"));
// const Profile = lazy(() => import("./pages/auth/Profile"));
// const Terms = lazy(() => import("./pages/legal/Terms"));
// const Privacy = lazy(() => import("./pages/legal/Privacy"));
// const Refund = lazy(() => import("./pages/legal/Refund"));
// const Shipping = lazy(() => import("./pages/legal/Shipping"));
// const WorkshopsPage = lazy(() => import("./pages/workshops/WorkshopsPage"));
// const WorkshopDetail = lazy(() => import("./pages/workshops/WorkshopDetail"));
// const RecipesPage = lazy(() => import("./pages/recipes/RecipesPage"));
// const RecipeDetailPage = lazy(() => import("./pages/recipes/RecipeDetailPage"));
// const OurTeam = lazy(() => import("./pages/info/OurTeam"));
// const FAQ = lazy(() => import("./pages/info/FAQ"));
// const Donation = lazy(() => import("./pages/Donation"));
// const VolunteerPage = lazy(() => import("./pages/VolunteerPage"));
// const Products = lazy(() => import("./pages/products/Products"));
// const ProductDetail = lazy(() => import("./pages/products/ProductDetail"));
// const Cart = lazy(() => import("./pages/Cart"));
// const Checkout = lazy(() => import("./pages/Checkout"))
// const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
// const Events = lazy(() => import("./pages/events/Events"));
// const EventDetail = lazy(() => import("./pages/events/EventDetail"));
// const Wishlist = lazy(() => import("./pages/Wishlist"));
// const MyEnrollments = lazy(() => import("./pages/MyEnrollments"));
// const Orders = lazy(() => import("./pages/Orders"));
// const Appointment = lazy(() => import("./components/home/AppointmentBooking"));
// const ProgramDetail = lazy(() => import("./pages/ProgramDetail"));
// const Programs = lazy(() => import("./pages/Programs"));
// const Courses = lazy(() => import("./pages/Courses"))
// const CourseDetail = lazy(() => import("./pages/CourseDetail"));
// const StudentExam = lazy(() => import("./pages/student/ExamPage"))
// const AttemptExam = lazy(() => import("./pages/student/ExamAttemptPage"))
// const MyResults = lazy(() => import("./pages/student/ExamResultPage"))
// const DetailedAttemptPage = lazy(() => import("./pages/student/DetailedAttemptPage"))
// const LmsCourses = lazy(() => import("./pages/LmsCourses"))
// const LMSCourseDetail = lazy(() => import("./pages/LMSCourseDetail"))
// const Diseases = lazy(() => import("./pages/Diseases"));
// const DiseasePage = lazy(() => import("./pages/DiseasePage"));
// const Gallery = lazy(() => import("./pages/Gallery"));
// const SessionCourse = lazy(() => import("./pages/SessionCourse.jsx"));
// const ReportCourse = lazy(() => import("./pages/ReportCourse.jsx"));

// // Admin Pages
// const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
// const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
// const AdminNotFound = lazy(() => import("./pages/admin/AdminNotFound"));
// const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
// const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
// const AdminBlogs = lazy(() => import("./pages/admin/AdminBlogs"));
// const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
// const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
// const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
// const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"));
// const AdminTeam = lazy(() => import("./pages/admin/AdminTeam"));
// const AdminPersonalSessions = lazy(() => import("./pages/admin/AdminPersonalSessions"));
// const AdminTutorSlots = lazy(() => import("./pages/admin/AdminTutorSlots"));
// const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
// const AdminRecipes = lazy(() => import("./pages/admin/AdminRecipes"));
// const AdminContacts = lazy(() => import("./pages/admin/AdminContacts"));
// const AdminDonations = lazy(() => import("./pages/admin/AdminDonations"));
// const AdminNewsletter = lazy(() => import("./pages/admin/AdminNewsletter"));
// const AdminEnrollments = lazy(() => import("./pages/admin/AdminEnrollments"));
// const AdminAppointments = lazy(() => import("./pages/admin/AdminAppointments"));
// const AdminPrograms = lazy(() => import("./pages/admin/AdminPrograms"));
// const AdminProgramForm = lazy(() => import("./pages/admin/AdminProgramForm"));
// const AdminVideoLibrary = lazy(() => import("./pages/admin/AdminVideoLibrary"));
// const AdminPdfLibrary = lazy(() => import("./pages/admin/AdminPdfLibrary"));
// const Admingstmaster = lazy(() => import("./pages/admin/AdminGstMaster"));
// const AdminExams = lazy(() => import("./pages/admin/AdminExams"));
// const AdminQuestion = lazy(() => import("./pages/admin/AdminQuestion"));
// const AdminResult = lazy(() => import("./pages/admin/AdminResult"));
// const AdminAttemptExam = lazy(() => import("./pages/admin/AdminAttemptExam"));
// const AdminDiseases = lazy(() => import("./pages/admin/AdminDiseases"));
// const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
// const AdminLocations = lazy(() => import("./pages/admin/AdminLocations.jsx"));
// const AdminStaff = lazy(() => import("./pages/admin/AdminStaff"));
// const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
// const AdminRoles = lazy(() => import("./pages/admin/AdminRoles"));



// import AdminRoute from "./components/common/AdminRoute";
// import AdminLayout from "./components/admin/AdminLayout";
// import MainLayout from "./components/common/MainLayout";

// // Loading Component
// const PageLoader = () => (
//   <div className="min-h-screen flex items-center justify-center bg-gray-50">
//     <div className="w-12 h-12 border-4 border-green-900 border-t-transparent rounded-full animate-spin"></div>
//   </div>
// );

// import { Toaster } from "react-hot-toast";
// import ExamResultPage from "./pages/student/ExamResultPage";



// function App() {
//   return (
//     <>
//       <Toaster position="top-center" />
//       <Suspense fallback={<PageLoader />}>
//         <Routes>
//           {/* Customer Routes with Main Layout */}
//           <Route element={<MainLayout />}>
//             <Route path="/" element={<Home />} />
//             <Route path="/about" element={<About />} />
//             <Route path="/books" element={<BookCart />} />
//             <Route path="/workshops" element={<WorkshopsPage />} />
//             <Route path="/workshops/:slug" element={<WorkshopDetail />} />
//             <Route path="/events" element={<Events />} />
//             <Route path="/events/:slug" element={<EventDetail />} />
//             <Route path="/recipes" element={<RecipesPage />} />
//             <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
//             <Route path="/products" element={<Products />} />
//             <Route path="/products/:identifier" element={<ProductDetail />} />
//             <Route path="/blog" element={<Blog isPage={true} />} />
//             <Route path="/blog/:slug" element={<BlogDetail />} />
//             <Route path="/contact" element={<Contact />} />
//             <Route path="/our-team" element={<OurTeam />} />
//             <Route path="/faq" element={<FAQ isPage={true} />} />
//             <Route path="/profile" element={<Profile />} />
//             <Route path="/wishlist" element={<Wishlist />} />
//             <Route path="/my-enrollments" element={<MyEnrollments />} />
//             <Route path="/terms" element={<Terms />} />
//             <Route path="/privacy" element={<Privacy />} />
//             <Route path="/refund" element={<Refund />} />
//             <Route path="/Shipping" element={<Shipping />} />
//             <Route path="/donation" element={<Donation />} />
//             <Route path="/volunteer" element={<VolunteerPage />} />
//             <Route path="/cart" element={<Cart />} />
//             <Route path="/checkout" element={<Checkout />} />
//             <Route path="/checkout-success" element={<CheckoutSuccess />} />
//             <Route path="/orders" element={<Orders />} />
//             <Route path="/appointment" element={<Appointment />} />
//             <Route path="/programs" element={<Programs />} />
//             <Route path="/programs/:slug" element={<ProgramDetail />} />
//             <Route path="/courses" element={<Courses />} />
//             <Route path="/course/:id" element={<CourseDetail />} />
//             <Route path="/exams" element={<StudentExam />} />
//             <Route path="/exam/:examId" element={<AttemptExam />} />
//             <Route path="/my-results" element={<ExamResultPage />} />
//             <Route path="/attempt/:attemptId" element={<DetailedAttemptPage />} />
//             <Route path="/lms-courses" element={<LmsCourses />} />
//             <Route path="/lms-courses/:slug" element={<LMSCourseDetail />} />
//             <Route path="/diseases" element={<Diseases />} />
//             <Route path="/diseases/:slug" element={<DiseasePage />} />
//             <Route path="/gallery" element={<Gallery />} />

//           </Route>

//           {/* <Route path="/session-course" element={<SessionCourse />} />
//           <Route path="/report-course" element={<ReportCourse />} /> */}
//           <Route path="/nds-live-workshop" element={<SessionCourse />} />
//           <Route path="/free-nds-health-report" element={<ReportCourse />} />

//           {/* Admin Login - Standalone */}
//           <Route path="/admin/login" element={<AdminLogin />} />

//           {/* Admin Routes (Standalone Layout) */}
//           <Route element={<AdminRoute />}>
//             <Route element={<AdminLayout />}>
//               <Route path="/admin" element={<Dashboard />} />
//               <Route path="/admin/products" element={<AdminProducts />} />
//               <Route path="/admin/staff" element={<AdminStaff />} />
//               <Route path="/admin/customers" element={<AdminCustomers />} />
//               <Route path="/admin/blogs" element={<AdminBlogs />} />
//               <Route path="/admin/orders" element={<AdminOrders />} />
//               <Route path="/admin/courses" element={<AdminCourses />} />
//               <Route path="/admin/events" element={<AdminEvents />} />
//               <Route path="/admin/reviews" element={<AdminReviews />} />
//               <Route path="/admin/team" element={<AdminTeam />} />
//               <Route path="/admin/personal-sessions" element={<AdminPersonalSessions />} />
//               <Route path="/admin/tutor-slots" element={<AdminTutorSlots />} />
//               <Route path="/admin/categories" element={<AdminCategories />} />
//               <Route path="/admin/recipes" element={<AdminRecipes />} />
//               <Route path="/admin/contacts" element={< AdminContacts />} />
//               <Route path="/admin/donations" element={<AdminDonations />} />
//               <Route path="/admin/newsletter" element={< AdminNewsletter />} />
//               <Route path="/admin/enrollments" element={<AdminEnrollments />} />
//               <Route path="/admin/appointments" element={<AdminAppointments />} />
//               <Route path="/admin/programs" element={<AdminPrograms />} />
//               <Route path="/admin/programs/create" element={<AdminProgramForm />} />
//               <Route path="/admin/programs/edit/:id" element={<AdminProgramForm />} />
//               <Route path="/admin/video-library" element={<AdminVideoLibrary />} />
//               <Route path="/admin/pdf-library" element={<AdminPdfLibrary />} />
//               <Route path="/admin/gst-master" element={<Admingstmaster />} />
//               <Route path="/admin/exams" element={<AdminExams />} />
//               <Route path="/admin/question" element={<AdminQuestion />} />
//               <Route path="/admin/result" element={<AdminResult />} />
//               <Route path="/admin/attemptExam" element={<AdminAttemptExam />} />
//               <Route path="/admin/diseases" element={<AdminDiseases />} />
//               <Route path="/admin/gallery" element={<AdminGallery />} />
//               <Route path="/admin/locations" element={<AdminLocations />} />
//               <Route path="/admin/payments" element={<AdminPayments />} />
//               <Route path="/admin/roles" element={<AdminRoles />} />



//               {/* Add more admin routes here */}
//               <Route path="/admin/*" element={<AdminNotFound />} />
//             </Route>
//           </Route>
//         </Routes>
//       </Suspense>
//     </>
//   );
// }

// export default App;
