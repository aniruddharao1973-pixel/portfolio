import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { PageLoader } from './components/ui/PageLoader.jsx';

import { PublicLayout } from './layouts/PublicLayout.jsx';
import { AdminLayout, ProtectedAdminRoute } from './layouts/AdminLayout.jsx';

import { HomePage } from './pages/public/HomePage.jsx';
import { AboutPage } from './pages/public/AboutPage.jsx';
import { ExperiencePage } from './pages/public/ExperiencePage.jsx';
import { SkillsPage } from './pages/public/SkillsPage.jsx';
import { ProjectsPage } from './pages/public/ProjectsPage.jsx';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage.jsx';
import { EducationPage } from './pages/public/EducationPage.jsx';
import { CertificationsPage } from './pages/public/CertificationsPage.jsx';
import { AchievementsPage } from './pages/public/AchievementsPage.jsx';
import { GitHubPage } from './pages/public/GitHubPage.jsx';
import { BlogPage } from './pages/public/BlogPage.jsx';
import { BlogPostPage } from './pages/public/BlogPostPage.jsx';
import { HobbiesPage } from './pages/public/HobbiesPage.jsx';
import { ContactPage } from './pages/public/ContactPage.jsx';
import { NotFoundPage } from './pages/public/NotFoundPage.jsx';

import { AdminLoginPage } from './pages/admin/AdminLoginPage.jsx';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.jsx';
import { AdminProfilePage } from './pages/admin/AdminProfilePage.jsx';
import { AdminExperiencePage } from './pages/admin/AdminExperiencePage.jsx';
import { AdminSkillsPage } from './pages/admin/AdminSkillsPage.jsx';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage.jsx';
import { AdminEducationPage } from './pages/admin/AdminEducationPage.jsx';
import { AdminCertificationsPage } from './pages/admin/AdminCertificationsPage.jsx';
import { AdminAchievementsPage } from './pages/admin/AdminAchievementsPage.jsx';
import { AdminBlogPage } from './pages/admin/AdminBlogPage.jsx';
import { AdminHobbiesPage } from './pages/admin/AdminHobbiesPage.jsx';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage.jsx';
import { AdminMediaPage } from './pages/admin/AdminMediaPage.jsx';
import { AdminResumePage } from './pages/admin/AdminResumePage.jsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.jsx';

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <SiteProvider>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <PageLoader />
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/experience" element={<ExperiencePage />} />
                  <Route path="/skills" element={<SkillsPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/education" element={<EducationPage />} />
                  <Route path="/certifications" element={<CertificationsPage />} />
                  <Route path="/achievements" element={<AchievementsPage />} />
                  <Route path="/github" element={<GitHubPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogPostPage />} />
                  <Route path="/hobbies" element={<HobbiesPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedAdminRoute>
                      <AdminLayout />
                    </ProtectedAdminRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />
                  <Route path="experience" element={<AdminExperiencePage />} />
                  <Route path="skills" element={<AdminSkillsPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="education" element={<AdminEducationPage />} />
                  <Route path="certifications" element={<AdminCertificationsPage />} />
                  <Route path="achievements" element={<AdminAchievementsPage />} />
                  <Route path="blog" element={<AdminBlogPage />} />
                  <Route path="hobbies" element={<AdminHobbiesPage />} />
                  <Route path="enquiries" element={<AdminEnquiriesPage />} />
                  <Route path="media" element={<AdminMediaPage />} />
                  <Route path="resume" element={<AdminResumePage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </SiteProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
