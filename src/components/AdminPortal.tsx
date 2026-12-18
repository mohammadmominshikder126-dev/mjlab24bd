import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  ExternalLink,
  ImagePlus,
  Lock,
  LogOut,
  RefreshCw,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  changeAdminPassword,
  compressProjectImage,
  deleteProject,
  fetchAdminAnalytics,
  getAdminStatus,
  loginAdmin,
  logoutAdmin,
  setupAdminPassword,
  updateSiteSettings,
  uploadProject,
  type AnalyticsSummary,
  type SiteSettings,
} from '../lib/apiClient';
import type { ProjectItem } from '../data/portfolioData';
import { WhatsAppIcon } from './WhatsAppIcon';

interface AdminPortalProps {
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  settings: SiteSettings;
  onSettingsChanged: (settings: SiteSettings) => void;
  uploadedProjects: ProjectItem[];
  onProjectsChanged: () => Promise<void>;
  onClose: () => void;
}

type AdminTab = 'analytics' | 'upload' | 'settings';

function formatEventLabel(eventType: string): string {
  if (eventType === 'whatsapp_click') return 'WhatsApp Click';
  if (eventType === 'project_view') return 'Project View';
  return 'Website Visit';
}

export function AdminPortal({
  adminToken,
  onAdminTokenChange,
  settings,
  onSettingsChanged,
  uploadedProjects,
  onProjectsChanged,
  onClose,
}: AdminPortalProps) {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [envManaged, setEnvManaged] = useState(false);

  // Auth forms
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmSetupPassword, setConfirmSetupPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard tabs
  const [activeTab, setActiveTab] = useState<AdminTab>('upload');

  // Analytics state
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  // Upload project form state
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [location, setLocation] = useState('United States');
  const [category, setCategory] = useState<'SaaS & Tech' | 'E-Commerce' | 'Local & B2B'>('SaaS & Tech');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [headlineMetric, setHeadlineMetric] = useState('');
  const [summary, setSummary] = useState('');
  const [timeline, setTimeline] = useState('2 weeks');
  const [liveUrl, setLiveUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('Custom responsive design, Mobile optimization, Fast launch');
  const [stackText, setStackText] = useState('HTML, CSS, JavaScript, React');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingProject, setSubmittingProject] = useState(false);
  const [projectError, setProjectError] = useState('');
  const [projectSuccess, setProjectSuccess] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // WhatsApp settings state
  const [whatsappUrlInput, setWhatsappUrlInput] = useState(settings.whatsappUrl);
  const [whatsappNumberInput, setWhatsappNumberInput] = useState(settings.whatsappNumber);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState('');

  useEffect(() => {
    setWhatsappUrlInput(settings.whatsappUrl);
    setWhatsappNumberInput(settings.whatsappNumber);
  }, [settings]);

  const checkStatus = useCallback(async () => {
    setCheckingStatus(true);
    try {
      const status = await getAdminStatus(adminToken);
      setConfigured(status.configured);
      setEnvManaged(status.envManaged);
      if (adminToken && !status.authenticated) {
        onAdminTokenChange(null);
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to reach admin service.',
      );
    } finally {
      setCheckingStatus(false);
    }
  }, [adminToken, onAdminTokenChange]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const loadAnalytics = useCallback(async () => {
    if (!adminToken) return;
    setLoadingAnalytics(true);
    setAnalyticsError('');
    try {
      const result = await fetchAdminAnalytics(adminToken);
      setAnalytics(result);
    } catch (error) {
      setAnalyticsError(
        error instanceof Error ? error.message : 'Unable to load visitor analytics.',
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (adminToken) {
      loadAnalytics();
    }
  }, [adminToken, loadAnalytics]);

  const handleSetupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmSetupPassword) {
      setAuthError('Both passwords must match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const token = await setupAdminPassword(passwordInput.trim());
      setConfigured(true);
      setPasswordInput('');
      setConfirmSetupPassword('');
      onAdminTokenChange(token);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError('');
    if (!passwordInput.trim()) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const token = await loginAdmin(passwordInput);
      setPasswordInput('');
      onAdminTokenChange(token);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Login failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin(adminToken);
    onAdminTokenChange(null);
    setAnalytics(null);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProjectError('');
    setUploadingImage(true);
    try {
      const dataUrl = await compressProjectImage(file);
      setImageUrl(dataUrl);
    } catch (error) {
      setProjectError(
        error instanceof Error ? error.message : 'Failed to load image.',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken) return;
    setProjectError('');
    setProjectSuccess('');

    if (title.trim().length < 2) {
      setProjectError('Please enter a project title (at least 2 characters).');
      return;
    }
    if (client.trim().length < 2) {
      setProjectError('Please enter a client or brand name.');
      return;
    }
    if (headlineMetric.trim().length < 2) {
      setProjectError('Please enter a short result highlight.');
      return;
    }
    if (summary.trim().length < 10) {
      setProjectError('Please enter a project summary (at least 10 characters).');
      return;
    }
    if (liveUrl.trim() && !/^https?:\/\//i.test(liveUrl.trim())) {
      setProjectError('Live website link must start with https:// or http://.');
      return;
    }

    setSubmittingProject(true);
    try {
      await uploadProject(adminToken, {
        title,
        client,
        location: location.trim() || 'Remote',
        category,
        year,
        headlineMetric,
        summary,
        timeline: timeline.trim() || '2 weeks',
        liveUrl,
        imageUrl,
        deliverables: deliverablesText.split(','),
        stack: stackText.split(','),
      });
      await onProjectsChanged();
      setProjectSuccess(`"${title.trim()}" is now live with photo in Selected Work.`);
      setTitle('');
      setClient('');
      setHeadlineMetric('');
      setSummary('');
      setLiveUrl('');
      setImageUrl('');
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!adminToken) return;
    setDeletingId(projectId);
    setProjectError('');
    try {
      await deleteProject(adminToken, projectId);
      setConfirmDeleteId(null);
      await onProjectsChanged();
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken) return;
    setSettingsError('');
    setSettingsSuccess('');

    if (!/^https?:\/\//i.test(whatsappUrlInput.trim())) {
      setSettingsError('WhatsApp link must start with https:// or http://.');
      return;
    }
    if (!whatsappNumberInput.trim()) {
      setSettingsError('Please enter a display phone number.');
      return;
    }

    setSavingSettings(true);
    try {
      const updated = await updateSiteSettings(adminToken, {
        whatsappUrl: whatsappUrlInput.trim(),
        whatsappNumber: whatsappNumberInput.trim(),
      });
      onSettingsChanged(updated);
      setSettingsSuccess('WhatsApp link and number updated across the entire website.');
    } catch (error) {
      setSettingsError(
        error instanceof Error ? error.message : 'Could not update WhatsApp settings.',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken) return;
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    if (newPassword.trim().length < 6) {
      setPasswordChangeError('New password must be at least 6 characters.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeAdminPassword(adminToken, currentPassword, newPassword.trim());
      setCurrentPassword('');
      setNewPassword('');
      setPasswordChangeSuccess('Admin password updated successfully.');
    } catch (error) {
      setPasswordChangeError(
        error instanceof Error ? error.message : 'Could not update password.',
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050B18] text-[#F4F7FC]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/[0.1] bg-[#050B18]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.16] px-3 py-1.5 text-xs font-medium text-[#F4F7FC] transition-colors hover:border-[#1E78FF]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Site</span>
            </button>
            <span className="font-display text-base font-semibold text-[#F4F7FC]">
              MJLAB Admin
            </span>
          </div>

          {adminToken ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.16] px-3 py-1.5 text-xs font-medium text-[#A3B3CC] transition-colors hover:border-white/40 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
        {checkingStatus ? (
          <div className="flex min-h-[45vh] items-center justify-center text-sm text-[#A3B3CC]">
            Loading admin panel...
          </div>
        ) : !adminToken ? (
          !configured ? (
            <form
              onSubmit={handleSetupSubmit}
              className="mx-auto max-w-md rounded-2xl border border-white/[0.12] bg-[#0B1528] p-8"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E78FF]/15 text-[#5BA3FF]">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-[#F4F7FC]">
                Set Admin Password
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#A3B3CC]">
                Choose your admin password once to lock the panel. After saving, you
                can log in anytime using this password.
              </p>

              {authError ? (
                <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {authError}
                </p>
              ) : null}

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="setup-password" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                    New Admin Password
                  </label>
                  <input
                    id="setup-password"
                    type="password"
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter password (min 6 chars)"
                    className="min-h-[46px] w-full rounded-lg border border-white/[0.15] bg-[#050B18] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="setup-password-confirm" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                    Confirm Password
                  </label>
                  <input
                    id="setup-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmSetupPassword}
                    onChange={(e) => setConfirmSetupPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="min-h-[46px] w-full rounded-lg border border-white/[0.15] bg-[#050B18] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="mt-6 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#1E78FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3B8BFF] disabled:opacity-60"
              >
                {authSubmitting ? 'Saving...' : 'Save Password & Enter'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleLoginSubmit}
              className="mx-auto max-w-md rounded-2xl border border-white/[0.12] bg-[#0B1528] p-8"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E78FF]/15 text-[#5BA3FF]">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-[#F4F7FC]">
                Admin Login
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#A3B3CC]">
                Enter your admin password to upload projects, change the WhatsApp link,
                and view visitor counts.
              </p>

              {authError ? (
                <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {authError}
                </p>
              ) : null}

              <div className="mt-6">
                <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="min-h-[46px] w-full rounded-lg border border-white/[0.15] bg-[#050B18] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="mt-6 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#1E78FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3B8BFF] disabled:opacity-60"
              >
                {authSubmitting ? 'Checking...' : 'Login to Admin Panel'}
              </button>
            </form>
          )
        ) : (
          <div>
            {/* Dashboard Header & Tabs */}
            <div className="flex flex-col justify-between gap-6 border-b border-white/[0.1] pb-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium text-[#5BA3FF]">Password Protected</p>
                <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#F4F7FC]">
                  Studio Dashboard
                </h1>
              </div>

              <div
                role="tablist"
                className="flex flex-wrap gap-1 rounded-xl border border-white/[0.12] bg-[#0B1528] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'upload'}
                  onClick={() => setActiveTab('upload')}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'upload'
                      ? 'bg-[#1E78FF] text-white'
                      : 'text-[#A3B3CC] hover:text-white'
                  }`}
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Project</span>
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'settings'}
                  onClick={() => setActiveTab('settings')}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-[#1E78FF] text-white'
                      : 'text-[#A3B3CC] hover:text-white'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>WhatsApp Link</span>
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeTab === 'analytics'}
                  onClick={() => setActiveTab('analytics')}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'analytics'
                      ? 'bg-[#1E78FF] text-white'
                      : 'text-[#A3B3CC] hover:text-white'
                  }`}
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Visits &amp; Clicks</span>
                </button>
              </div>
            </div>

            {activeTab === 'upload' ? (
              <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
                <form
                  onSubmit={handleUploadSubmit}
                  className="space-y-5 rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6 sm:p-8 lg:col-span-7"
                >
                  <h2 className="font-display text-xl font-semibold text-[#F4F7FC]">
                    Upload New Project with Photo
                  </h2>

                  {projectError ? (
                    <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                      {projectError}
                    </p>
                  ) : null}

                  {projectSuccess ? (
                    <p className="flex items-center gap-2 rounded-lg border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-2.5 text-xs text-[#9BF0B8]">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{projectSuccess}</span>
                    </p>
                  ) : null}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="proj-title" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Project Title *
                      </label>
                      <input
                        id="proj-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Summit Realty Platform"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="proj-client" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Client / Brand *
                      </label>
                      <input
                        id="proj-client"
                        type="text"
                        value={client}
                        onChange={(e) => setClient(e.target.value)}
                        placeholder="Summit Realty"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="proj-category" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Category
                      </label>
                      <select
                        id="proj-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as 'SaaS & Tech' | 'E-Commerce' | 'Local & B2B')}
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3 py-2 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                      >
                        <option value="SaaS & Tech">SaaS &amp; Tech</option>
                        <option value="E-Commerce">E-Commerce</option>
                        <option value="Local & B2B">Local &amp; B2B</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="proj-location" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Location
                      </label>
                      <input
                        id="proj-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Toronto, ON"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="proj-year" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Year
                      </label>
                      <input
                        id="proj-year"
                        type="text"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="2026"
                        className="min-h-[44px] w-full tabular-nums rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="proj-metric" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Result Highlight *
                      </label>
                      <input
                        id="proj-metric"
                        type="text"
                        value={headlineMetric}
                        onChange={(e) => setHeadlineMetric(e.target.value)}
                        placeholder="+85% More Inquiries"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="proj-timeline" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Timeline
                      </label>
                      <input
                        id="proj-timeline"
                        type="text"
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        placeholder="2 weeks"
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="proj-summary" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                      Summary *
                    </label>
                    <textarea
                      id="proj-summary"
                      rows={3}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Short description of the website you built..."
                      className="w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="proj-live-url" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                      Live Website Link (Optional)
                    </label>
                    <input
                      id="proj-live-url"
                      type="url"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                      Project Photo (Upload from Phone/PC or Paste URL)
                    </span>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={imageUrl.startsWith('data:') ? 'Photo selected and ready to upload' : imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        readOnly={imageUrl.startsWith('data:')}
                        placeholder="Paste https:// image URL or choose a photo"
                        className="min-h-[44px] flex-1 rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#1E78FF] focus:outline-none"
                      />
                      <label className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E78FF]/60 bg-[#1E78FF]/15 px-4 py-2 text-xs font-semibold text-[#5BA3FF] transition-colors hover:bg-[#1E78FF]/25">
                        <ImagePlus className="h-4 w-4" />
                        <span>{uploadingImage ? 'Loading...' : 'Choose Photo'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    {imageUrl ? (
                      <div className="mt-3 flex items-center gap-4">
                        <img
                          src={imageUrl}
                          alt="Project preview"
                          className="h-20 w-32 rounded-lg border border-white/[0.14] object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="cursor-pointer text-xs text-[#A3B3CC] underline hover:text-white"
                        >
                          Remove photo
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="proj-deliverables" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Deliverables (comma separated)
                      </label>
                      <input
                        id="proj-deliverables"
                        type="text"
                        value={deliverablesText}
                        onChange={(e) => setDeliverablesText(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="proj-stack" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                        Technologies (comma separated)
                      </label>
                      <input
                        id="proj-stack"
                        type="text"
                        value={stackText}
                        onChange={(e) => setStackText(e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-3.5 py-2 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingProject || uploadingImage}
                    className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E78FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3B8BFF] disabled:opacity-60"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{submittingProject ? 'Publishing...' : 'Upload Project to Website'}</span>
                  </button>
                </form>

                {/* Manage Uploaded Projects */}
                <div className="space-y-4 lg:col-span-5">
                  <h2 className="font-display text-xl font-semibold text-[#F4F7FC]">
                    Uploaded Projects ({uploadedProjects.length})
                  </h2>

                  {uploadedProjects.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6 text-sm text-[#A3B3CC]">
                      No custom projects uploaded yet. Add a title, details, and photo
                      on the left to publish directly to your homepage.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {uploadedProjects.map((project) => (
                        <div
                          key={project.id}
                          className="flex items-start gap-3 rounded-xl border border-white/[0.1] bg-[#0B1528] p-3.5"
                        >
                          {project.image ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              className="h-14 w-20 shrink-0 rounded-lg border border-white/[0.08] object-cover"
                            />
                          ) : null}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#F4F7FC]">
                              {project.title}
                            </p>
                            <p className="mt-0.5 tabular-nums text-xs text-[#A3B3CC]">
                              {project.category} · {project.year}
                            </p>
                            {project.liveUrl ? (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-[#5BA3FF] hover:underline"
                              >
                                <span>Live Link</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : null}
                          </div>

                          {confirmDeleteId === project.id ? (
                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === project.id}
                                onClick={() => handleDeleteProject(project.id)}
                                className="cursor-pointer rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                              >
                                {deletingId === project.id ? '...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer text-[11px] text-[#A3B3CC] hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(project.id)}
                              aria-label={`Delete ${project.title}`}
                              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.12] text-[#A3B3CC] transition-colors hover:border-red-400/50 hover:text-red-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'settings' ? (
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* WhatsApp Link Settings */}
                <form
                  onSubmit={handleSaveSettings}
                  className="space-y-5 rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6 sm:p-8"
                >
                  <div className="flex items-center gap-2.5">
                    <WhatsAppIcon className="h-6 w-6 text-[#25D366]" />
                    <h2 className="font-display text-xl font-semibold text-[#F4F7FC]">
                      Update WhatsApp Link
                    </h2>
                  </div>
                  <p className="text-sm text-[#A3B3CC]">
                    Any change saved here updates every WhatsApp button across the
                    header, homepage banner, pricing cards, case studies, and footer
                    instantly.
                  </p>

                  {settingsError ? (
                    <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                      {settingsError}
                    </p>
                  ) : null}

                  {settingsSuccess ? (
                    <p className="flex items-center gap-2 rounded-lg border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-2.5 text-xs text-[#9BF0B8]">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{settingsSuccess}</span>
                    </p>
                  ) : null}

                  <div>
                    <label htmlFor="wa-url" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                      WhatsApp Link URL *
                    </label>
                    <input
                      id="wa-url"
                      type="url"
                      value={whatsappUrlInput}
                      onChange={(e) => setWhatsappUrlInput(e.target.value)}
                      placeholder="https://wa.me/MD_NAYEM_HASANSL?s=t"
                      className="min-h-[46px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#25D366] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="wa-number" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                      Display WhatsApp Number *
                    </label>
                    <input
                      id="wa-number"
                      type="text"
                      value={whatsappNumberInput}
                      onChange={(e) => setWhatsappNumberInput(e.target.value)}
                      placeholder="+8801923948150"
                      className="min-h-[46px] w-full tabular-nums rounded-lg border border-white/[0.14] bg-[#050B18] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#25D366] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#05180E] transition-colors hover:bg-[#1EBE5A] disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" />
                    <span>{savingSettings ? 'Saving...' : 'Save WhatsApp Settings'}</span>
                  </button>
                </form>

                {/* Change Admin Password */}
                <form
                  onSubmit={handleChangePassword}
                  className="space-y-5 rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6 sm:p-8"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-5 w-5 text-[#5BA3FF]" />
                    <h2 className="font-display text-xl font-semibold text-[#F4F7FC]">
                      Change Admin Password
                    </h2>
                  </div>

                  {envManaged ? (
                    <p className="rounded-lg border border-white/[0.12] bg-[#050B18] p-4 text-sm text-[#A3B3CC]">
                      Your admin password is set by the <span className="font-semibold text-white">ADMIN_PASSWORD</span>{' '}
                      secret in project settings. Update it there anytime to change your
                      login password.
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-[#A3B3CC]">
                        Keep your admin panel secure by changing your password whenever
                        needed.
                      </p>

                      {passwordChangeError ? (
                        <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                          {passwordChangeError}
                        </p>
                      ) : null}

                      {passwordChangeSuccess ? (
                        <p className="flex items-center gap-2 rounded-lg border border-[#25D366]/35 bg-[#25D366]/10 px-4 py-2.5 text-xs text-[#9BF0B8]">
                          <Check className="h-4 w-4 shrink-0" />
                          <span>{passwordChangeSuccess}</span>
                        </p>
                      ) : null}

                      <div>
                        <label htmlFor="curr-pw" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                          Current Password
                        </label>
                        <input
                          id="curr-pw"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="min-h-[46px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-4 py-2.5 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="new-pw" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                          New Password (min 6 chars)
                        </label>
                        <input
                          id="new-pw"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="min-h-[46px] w-full rounded-lg border border-white/[0.14] bg-[#050B18] px-4 py-2.5 text-sm text-white focus:border-[#1E78FF] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#1E78FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3B8BFF] disabled:opacity-60"
                      >
                        {savingPassword ? 'Updating...' : 'Update Password'}
                      </button>
                    </>
                  )}
                </form>
              </div>
            ) : (
              <div className="mt-8 space-y-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-semibold text-[#F4F7FC]">
                    Visitor &amp; Link Summary
                  </h2>
                  <button
                    type="button"
                    onClick={loadAnalytics}
                    disabled={loadingAnalytics}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.15] px-3 py-1.5 text-xs font-medium text-[#F4F7FC] transition-colors hover:border-[#1E78FF] disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {analyticsError ? (
                  <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
                    {analyticsError}
                  </p>
                ) : null}

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6">
                    <p className="text-xs text-[#A3B3CC]">Total Website Visits</p>
                    <p className="mt-2 font-display tabular-nums text-4xl font-semibold text-[#F4F7FC]">
                      {analytics ? analytics.totalVisits : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6">
                    <p className="text-xs text-[#A3B3CC]">WhatsApp Link Clicks</p>
                    <p className="mt-2 font-display tabular-nums text-4xl font-semibold text-[#25D366]">
                      {analytics ? analytics.whatsappClicks : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6">
                    <p className="text-xs text-[#A3B3CC]">Project Views</p>
                    <p className="mt-2 font-display tabular-nums text-4xl font-semibold text-[#5BA3FF]">
                      {analytics ? analytics.projectViews : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.1] bg-[#0B1528] p-6">
                    <p className="text-xs text-[#A3B3CC]">Uploaded Projects</p>
                    <p className="mt-2 font-display tabular-nums text-4xl font-semibold text-[#F4F7FC]">
                      {uploadedProjects.length}
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B1528]">
                  <div className="border-b border-white/[0.08] px-6 py-4">
                    <h3 className="text-sm font-semibold text-[#F4F7FC]">
                      Recent Visits &amp; Click Activity
                    </h3>
                  </div>

                  {!analytics || analytics.recentEvents.length === 0 ? (
                    <div className="px-6 py-12 text-center text-sm text-[#A3B3CC]">
                      No visitor events recorded yet. Share your link to start seeing
                      live visits and WhatsApp clicks.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-white/[0.08] text-xs text-[#A3B3CC]">
                          <tr>
                            <th className="px-6 py-3 font-medium">Action</th>
                            <th className="px-6 py-3 font-medium">Source / Target</th>
                            <th className="px-6 py-3 font-medium">Device</th>
                            <th className="px-6 py-3 font-medium">Referrer</th>
                            <th className="px-6 py-3 font-medium">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {analytics.recentEvents.map((event) => (
                            <tr key={event.id} className="text-xs text-[#E2E8F0]">
                              <td className="whitespace-nowrap px-6 py-3.5 font-medium">
                                {formatEventLabel(event.eventType)}
                              </td>
                              <td className="px-6 py-3.5 text-[#A3B3CC]">
                                {event.targetId}
                              </td>
                              <td className="px-6 py-3.5 capitalize text-[#A3B3CC]">
                                {event.deviceType}
                              </td>
                              <td className="px-6 py-3.5 text-[#A3B3CC]">
                                {event.referrerHost}
                              </td>
                              <td className="whitespace-nowrap tabular-nums px-6 py-3.5 text-[#A3B3CC]">
                                {new Date(event.createdAtMs).toLocaleString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
