import { useCallback, useEffect, useState } from 'react';
import { AppView, ResumeData, TemplateId } from './types/resume';
import {
  createNewResumeRecord,
  deleteSavedResume,
  duplicateSavedResume,
  getActiveResumeId,
  loadSavedResumes,
  setActiveResumeId,
  upsertResume,
} from './services/storageService';
import { Navbar } from './components/Navbar';
import { ToastContainer, ToastMessage } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { BuilderPage } from './pages/BuilderPage';
import { AiToolTab } from './components/AIAssistantPanel';
import { generateId } from './utils/resumeHelpers';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [resumes, setResumes] = useState<ResumeData[]>(() => loadSavedResumes());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const saved = loadSavedResumes();
    const storedActive = getActiveResumeId();
    if (storedActive && saved.some((r) => r.id === storedActive)) {
      return storedActive;
    }
    return saved[0]?.id ?? null;
  });

  const [builderLeftMode, setBuilderLeftMode] = useState<'form' | 'ai'>('form');
  const [builderAiTab, setBuilderAiTab] = useState<AiToolTab>('analyzer');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: 'success' | 'error' | 'info', title: string, description?: string) => {
      const id = generateId();
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    setActiveResumeId(activeId);
  }, [activeId]);

  const activeResume =
    resumes.find((r) => r.id === activeId) || resumes[0] || null;

  const handleNavigate = (view: AppView, sectionAnchor?: string) => {
    if (view === 'builder' && !activeResume) {
      const { resumes: next, created } = createNewResumeRecord('blank', 'modern-professional');
      setResumes(next);
      setActiveId(created.id);
    }
    setCurrentView(view);
    if (sectionAnchor) {
      setTimeout(() => {
        const el = document.getElementById(sectionAnchor);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateBlank = (templateId: TemplateId = 'modern-professional') => {
    const { resumes: next, created } = createNewResumeRecord('blank', templateId);
    setResumes(next);
    setActiveId(created.id);
    setBuilderLeftMode('form');
    setCurrentView('builder');
    window.scrollTo({ top: 0 });
    notify('success', 'New resume created');
  };

  const handleCreateSample = (templateId: TemplateId = 'modern-professional') => {
    const { resumes: next, created } = createNewResumeRecord('sample', templateId);
    setResumes(next);
    setActiveId(created.id);
    setBuilderLeftMode('form');
    setCurrentView('builder');
    window.scrollTo({ top: 0 });
    notify('success', 'Sample resume loaded');
  };

  const handleOpenResume = (id: string) => {
    setActiveId(id);
    setBuilderLeftMode('form');
    setCurrentView('builder');
    window.scrollTo({ top: 0 });
  };

  const handleDuplicateResume = (id: string) => {
    const { resumes: next, copy } = duplicateSavedResume(id);
    setResumes(next);
    if (copy) {
      setActiveId(copy.id);
      notify('success', 'Resume duplicated', `"${copy.title}" added to your dashboard.`);
    }
  };

  const handleDeleteResume = (id: string) => {
    const next = deleteSavedResume(id);
    setResumes(next);
    if (activeId === id) {
      setActiveId(next[0]?.id ?? null);
    }
    notify('info', 'Resume deleted');
  };

  const handleUpdateActiveResume = (updated: ResumeData) => {
    const next = upsertResume(updated);
    setResumes(next);
    setActiveId(updated.id);
  };

  const handleOpenAiToolForResume = (id: string, tool: AiToolTab) => {
    setActiveId(id);
    setBuilderAiTab(tool);
    setBuilderLeftMode('ai');
    setCurrentView('builder');
    window.scrollTo({ top: 0 });
  };

  const handleOpenAiFromLanding = (tool: AiToolTab) => {
    let targetId = activeResume?.id;
    if (!targetId) {
      const { resumes: next, created } = createNewResumeRecord('sample', 'modern-professional');
      setResumes(next);
      targetId = created.id;
    }
    handleOpenAiToolForResume(targetId, tool);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onCreateNew={() => handleCreateBlank('modern-professional')}
      />

      {currentView === 'landing' && (
        <LandingPage
          onCreateResume={(tpl) => handleCreateBlank(tpl || 'modern-professional')}
          onNavigate={handleNavigate}
          onOpenAiTool={handleOpenAiFromLanding}
        />
      )}

      {currentView === 'dashboard' && (
        <DashboardPage
          resumes={resumes}
          activeResumeId={activeId}
          onCreateBlank={handleCreateBlank}
          onCreateSample={handleCreateSample}
          onOpenResume={handleOpenResume}
          onDuplicateResume={handleDuplicateResume}
          onDeleteResume={handleDeleteResume}
          onOpenAiToolForResume={handleOpenAiToolForResume}
        />
      )}

      {currentView === 'builder' && activeResume && (
        <BuilderPage
          key={`${activeResume.id}-${builderLeftMode}-${builderAiTab}`}
          resume={activeResume}
          initialLeftMode={builderLeftMode}
          initialAiTab={builderAiTab}
          onChangeResume={handleUpdateActiveResume}
          onBackToDashboard={() => handleNavigate('dashboard')}
          onNotify={notify}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
