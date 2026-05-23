import { useEffect, useState } from "react";

import { AuditTrailPanel } from "../features/audit/components/AuditTrailPanel";
import { SoapDraftEditor } from "../features/draft/components/SoapDraftEditor";
import { VisitHistoryPanel } from "../features/history/components/VisitHistoryPanel";
import { PatientSummaryPanel } from "../features/patient/components/PatientSummaryPanel";
import { RoleSelector } from "../features/roles/components/RoleSelector";
import { TranscriptPanel } from "../features/transcript/components/TranscriptPanel";
import { apiClient } from "../services/api-client";
import type {
  SoapDraft,
  SoapNote,
  UserRole,
  WorkspaceResponse,
} from "../types/workspace";

const SAMPLE_TRANSCRIPT = `Doctor: Good morning. How have you been since your last follow-up?
Patient: My blood pressure readings at home have been a little high this week, usually around 148 over 92, and I have felt lightheaded a few times when I stand up too quickly.
`;

const EMPTY_SOAP: SoapNote = {
  subjective: "",
  objective: "",
  assessment: "",
  plan: "",
};

const VisitWorkspacePage = () => {
  const [role, setRole] = useState<UserRole>("doctor");
  const [workspace, setWorkspace] = useState<WorkspaceResponse | null>(null);
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPT);
  const [draft, setDraft] = useState<SoapDraft | null>(null);
  const [editedSoap, setEditedSoap] = useState<SoapNote>(EMPTY_SOAP);
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadWorkspace = async (activeRole: UserRole) => {
    setIsLoadingWorkspace(true);

    try {
      const response = await apiClient.getWorkspace(activeRole);
      setWorkspace(response);
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsLoadingWorkspace(false);
    }
  };

  useEffect(() => {
    void loadWorkspace(role);
  }, [role]);

  const handleGenerateDraft = async () => {
    setErrorMessage("");
    setStatusMessage("");
    setIsGenerating(true);

    try {
      const response = await apiClient.generateDraft(
        role,
        transcript,
        draft?.visitId,
      );
      setDraft(response);
      setEditedSoap(response.soap);
      setStatusMessage("SOAP draft generated. Review and edit before saving.");
      await loadWorkspace(role);
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveFinalNote = async () => {
    if (!draft) {
      return;
    }

    setErrorMessage("");
    setStatusMessage("");
    setIsSaving(true);

    try {
      await apiClient.saveFinalNote(role, {
        draftId: draft.draftId,
        visitId: draft.visitId,
        transcript,
        soap: editedSoap,
      });
      setDraft(null);
      setEditedSoap(EMPTY_SOAP);
      setStatusMessage("Finalized note saved to visit history.");
      await loadWorkspace(role);
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardDraft = async () => {
    if (!draft) {
      return;
    }

    setErrorMessage("");
    setStatusMessage("");

    try {
      await apiClient.discardDraft(role, draft.draftId, draft.visitId);
      setDraft(null);
      setEditedSoap(EMPTY_SOAP);
      setStatusMessage("Draft discarded.");
      await loadWorkspace(role);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleSoapChange = (field: keyof SoapNote, value: string) => {
    setEditedSoap((current) => ({
      ...current,
      [field]: value,
    }));
  };

  return (
    <main className="workspace-shell">
      <header className="hero-banner">
        <p className="hero-banner__eyebrow">Focused Technical Assignment</p>
        <h1>Doctor Visit Workspace</h1>
        <p className="hero-banner__description">
          A synthetic-patient prototype with backend role enforcement, AI draft
          generation, clinician finalization, persistent visit history, and
          audit logging.
        </p>
        <p className="hero-banner__meta">API base URL: {apiClient.baseUrl}</p>
      </header>

      <div className="workspace-layout">
        <div className="workspace-column workspace-column--primary">
          <RoleSelector role={role} onChange={setRole} />

          {isLoadingWorkspace || !workspace ? (
            <section className="panel">
              <p>Loading patient workspace...</p>
            </section>
          ) : (
            <>
              <PatientSummaryPanel patient={workspace.patient} />

              {workspace.access.canViewClinicalData ? (
                <>
                  <TranscriptPanel
                    transcript={transcript}
                    isBusy={isGenerating}
                    canGenerate={workspace.access.canGenerateAiNotes}
                    onChange={setTranscript}
                    onGenerate={handleGenerateDraft}
                  />
                  <SoapDraftEditor
                    draft={draft}
                    editedSoap={editedSoap}
                    canSave={workspace.access.canSaveClinicalNotes}
                    isSaving={isSaving}
                    onChange={handleSoapChange}
                    onSave={handleSaveFinalNote}
                    onDiscard={handleDiscardDraft}
                  />
                </>
              ) : (
                <section className="panel">
                  <div className="panel__header">
                    <p className="panel__eyebrow">Clinical Actions Restricted</p>
                    <h2>Non-clinical view</h2>
                    <p>
                      This role can view only limited patient demographics. Transcript,
                      AI draft generation, final note editing, visit history, and
                      audit details are withheld by the backend.
                    </p>
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        <aside className="workspace-column workspace-column--secondary">
          {errorMessage ? (
            <div className="feedback-banner is-error">{errorMessage}</div>
          ) : null}
          {statusMessage ? (
            <div className="feedback-banner is-success">{statusMessage}</div>
          ) : null}

          {workspace?.access.canViewClinicalData ? (
            <>
              <VisitHistoryPanel notes={workspace.visitHistory} />
              {workspace.access.canViewAuditTrail ? (
                <AuditTrailPanel events={workspace.recentAuditEvents} />
              ) : null}
            </>
          ) : null}
        </aside>
      </div>
    </main>
  );
};

export { VisitWorkspacePage };
