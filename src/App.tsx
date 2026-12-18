import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PackagesSection } from './components/PackagesSection';
import { ProcessAndProof } from './components/ProcessAndProof';
import { ProjectLightbox } from './components/ProjectLightbox';
import { WorkShowcase } from './components/WorkShowcase';
import {
  PROJECTS,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  type CurrencyCode,
  type ProjectItem,
} from './data/portfolioData';
import {
  fetchPublicData,
  trackPublicEvent,
  type SiteSettings,
} from './lib/apiClient';

const VISIT_SESSION_KEY = 'mjlab_visit_recorded_v2';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [selectedPackageId, setSelectedPackageId] = useState<string>('growth-business');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['copy-seo']);

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [uploadedProjects, setUploadedProjects] = useState<ProjectItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    whatsappUrl: WHATSAPP_URL,
    whatsappNumber: WHATSAPP_NUMBER,
  });

  const loadPublicData = useCallback(async () => {
    try {
      const data = await fetchPublicData();
      setUploadedProjects(data.projects);
      if (data.settings?.whatsappUrl) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to load site data:', error);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(VISIT_SESSION_KEY)) {
        sessionStorage.setItem(VISIT_SESSION_KEY, '1');
        trackPublicEvent('visit', 'homepage');
      }
    } catch {
      trackPublicEvent('visit', 'homepage');
    }
  }, []);

  const allProjects = useMemo(
    () => [...uploadedProjects, ...PROJECTS],
    [uploadedProjects],
  );

  const handleToggleAddon = useCallback((addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  }, []);

  const handleWhatsAppClick = useCallback((source: string) => {
    trackPublicEvent('whatsapp_click', source);
  }, []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    trackPublicEvent('project_view', project.id);
  }, []);

  return (
    <div className="min-h-screen bg-[#050B18] text-[#F4F7FC]">
      <Navbar
        whatsappUrl={settings.whatsappUrl}
        onWhatsAppClick={handleWhatsAppClick}
      />

      <main>
        <Hero
          whatsappUrl={settings.whatsappUrl}
          whatsappNumber={settings.whatsappNumber}
          onWhatsAppClick={handleWhatsAppClick}
        />

        <WorkShowcase
          projects={allProjects}
          onSelectProject={handleSelectProject}
        />

        <PackagesSection
          whatsappUrl={settings.whatsappUrl}
          currency={currency}
          onCurrencyChange={setCurrency}
          selectedPackageId={selectedPackageId}
          selectedAddonIds={selectedAddonIds}
          onSelectPackage={setSelectedPackageId}
          onToggleAddon={handleToggleAddon}
          onWhatsAppClick={handleWhatsAppClick}
        />

        <ProcessAndProof
          whatsappUrl={settings.whatsappUrl}
          whatsappNumber={settings.whatsappNumber}
          onWhatsAppClick={handleWhatsAppClick}
        />
      </main>

      <Footer
        whatsappUrl={settings.whatsappUrl}
        onOpenAdmin={() => setAdminOpen(true)}
        onWhatsAppClick={handleWhatsAppClick}
      />

      <ProjectLightbox
        project={selectedProject}
        whatsappUrl={settings.whatsappUrl}
        onClose={() => setSelectedProject(null)}
        onWhatsAppClick={handleWhatsAppClick}
      />

      {adminOpen ? (
        <AdminPortal
          adminToken={adminToken}
          onAdminTokenChange={setAdminToken}
          settings={settings}
          onSettingsChanged={setSettings}
          uploadedProjects={uploadedProjects}
          onProjectsChanged={loadPublicData}
          onClose={() => setAdminOpen(false)}
        />
      ) : null}
    </div>
  );
}
