import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { DemoPage } from './pages/DemoPage';
import { ProcessSection } from './components/ProcessSection';
import { AboutSection } from './components/AboutSection';
import { PricingPage } from './pages/PricingPage';
import { ContactPage } from './pages/ContactPage';
import { CustomerAuthPage } from './pages/CustomerAuthPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { PaymentPage } from './pages/PaymentPage';
import { FaqPage } from './pages/FaqPage';
import {
  initialSettings,
  defaultServices,
  defaultProjects,
  defaultPricingPlans,
  defaultTestimonials,
  defaultFaqs,
} from './data/defaultData';
import { Project, PricingPlan } from './types';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [enquiryNote, setEnquiryNote] = useState<string>('');
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const armedForSlashRef = useRef<boolean>(false);
  const armTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    try {
      localStorage.setItem('srijantech_theme', 'dark');
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      const s = window.location.search.toLowerCase();

      if (p.includes('customer/dashboard')) {
        setCurrentTab('customer-dashboard');
      } else if (p.includes('/admin') || h.includes('admin') || s.includes('admin=1')) {
        setCurrentTab('admin');
      }
    };

    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const clearArm = () => {
      armedForSlashRef.current = false;
      if (armTimerRef.current !== null) {
        window.clearTimeout(armTimerRef.current);
        armTimerRef.current = null;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = (e.key || '').toLowerCase();
      const isCtrlShiftA =
        (e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'a' || e.code === 'KeyA');

      if (isCtrlShiftA) {
        e.preventDefault();
        e.stopPropagation();
        clearArm();
        armedForSlashRef.current = true;
        armTimerRef.current = window.setTimeout(() => {
          armedForSlashRef.current = false;
          armTimerRef.current = null;
        }, 4000);
        return;
      }

      if (armedForSlashRef.current && (key === '/' || e.code === 'Slash')) {
        e.preventDefault();
        e.stopPropagation();
        clearArm();
        setCurrentTab('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (key === 'escape') {
        clearArm();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      clearArm();
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEnquiry = (note?: string) => {
    if (note) setEnquiryNote(note);
    setCurrentTab('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setShowPaymentModal(true);
  };

  const handleSelectPlan = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const activeAmount = selectedProject
    ? Number(selectedProject.estimated_cost || 25000)
    : selectedPlan
    ? Number(selectedPlan.price || 15000)
    : 25000;

  const activeTitle = selectedProject
    ? selectedProject.title
    : selectedPlan
    ? selectedPlan.name
    : 'Custom Website & Digital Solution';

  const activeImage = selectedProject?.thumbnail_url || '/assets/projects/ecommerce.webp';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        onOpenEnquiry={() => handleOpenEnquiry()}
      />

      <main className="flex-grow">
        {currentTab === 'home' && (
          <HomePage
            services={defaultServices}
            projects={defaultProjects}
            pricing={defaultPricingPlans}
            testimonials={defaultTestimonials}
            faqs={defaultFaqs}
            settings={initialSettings}
            onNavigate={handleNavigate}
            onOpenEnquiry={handleOpenEnquiry}
            onSelectProject={handleSelectProject}
            onOpenDemo={handleSelectProject}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {currentTab === 'services' && (
          <ServicesPage
            services={defaultServices}
            onNavigate={handleNavigate}
            onOpenEnquiry={handleOpenEnquiry}
          />
        )}

        {(currentTab === 'projects' || currentTab === 'live-projects') && (
          <ProjectsPage
            projects={defaultProjects}
            onSelectProject={handleSelectProject}
            onOpenDemo={handleSelectProject}
            onOpenEnquiry={handleOpenEnquiry}
          />
        )}

        {currentTab === 'demo' && (
          <DemoPage
            projects={defaultProjects}
            onOpenEnquiry={handleOpenEnquiry}
          />
        )}

        {currentTab === 'process' && (
          <div className="pt-24 pb-16">
            <ProcessSection onOpenEnquiry={() => handleOpenEnquiry()} />
          </div>
        )}

        {currentTab === 'about' && (
          <div className="pt-24 pb-16">
            <AboutSection
              settings={initialSettings}
              onOpenEnquiry={() => handleOpenEnquiry()}
              onNavigate={handleNavigate}
            />
          </div>
        )}

        {currentTab === 'pricing' && (
          <PricingPage
            pricing={defaultPricingPlans}
            onSelectPlan={handleSelectPlan}
            onOpenEnquiry={handleOpenEnquiry}
          />
        )}

        {currentTab === 'contact' && (
          <ContactPage
            settings={initialSettings}
            onNavigate={handleNavigate}
          />
        )}

        {(currentTab === 'customer' ||
          currentTab === 'customer-login' ||
          currentTab === 'customer-signup') && (
          <CustomerAuthPage
            initialMode={currentTab === 'customer-signup' ? 'signup' : 'login'}
            onNavigate={handleNavigate}
          />
        )}

        {currentTab === 'customer-dashboard' && (
          <CustomerDashboardPage onNavigate={handleNavigate} />
        )}

        {currentTab === 'admin' && (
          <AdminDashboardPage onNavigate={handleNavigate} />
        )}

        {currentTab === 'faq' && (
          <FaqPage faqs={defaultFaqs} onOpenEnquiry={() => handleOpenEnquiry()} />
        )}

        {showPaymentModal && (
          <PaymentPage
            selectedAmount={activeAmount}
            projectTitle={activeTitle}
            projectImage={activeImage}
            onClose={() => {
              setShowPaymentModal(false);
              setSelectedProject(null);
              setSelectedPlan(null);
            }}
          />
        )}
      </main>

      <Footer
        settings={initialSettings}
        onNavigate={handleNavigate}
        onOpenEnquiry={() => handleOpenEnquiry(enquiryNote || undefined)}
      />
    </div>
  );
};

export default App;


