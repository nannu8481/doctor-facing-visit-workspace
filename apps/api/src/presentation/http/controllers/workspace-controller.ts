import type { Request, Response } from "express";

import type { AppDependencies } from "../../../setup/dependencies.js";

const getWorkspace = async (
  request: Request,
  response: Response,
  dependencies: AppDependencies
) => {
  const workspace = await dependencies.getWorkspaceDataUseCase.execute(
    request.context.userRole
  );
  response.status(200).json(workspace);
};

const generateDraft = async (
  request: Request,
  response: Response,
  dependencies: AppDependencies
) => {
  const draft = await dependencies.generateSoapDraftUseCase.execute({
    transcript: String(request.body.transcript ?? ""),
    visitId: typeof request.body.visitId === "string" ? request.body.visitId : undefined,
    userRole: request.context.userRole
  });

  response.status(200).json(draft);
};

const saveFinalNote = async (
  request: Request,
  response: Response,
  dependencies: AppDependencies
) => {
  const note = await dependencies.saveFinalNoteUseCase.execute({
    draftId: typeof request.body.draftId === "string" ? request.body.draftId : null,
    visitId: String(request.body.visitId ?? ""),
    transcript: String(request.body.transcript ?? ""),
    userRole: request.context.userRole,
    soap: {
      subjective: String(request.body.soap?.subjective ?? ""),
      objective: String(request.body.soap?.objective ?? ""),
      assessment: String(request.body.soap?.assessment ?? ""),
      plan: String(request.body.soap?.plan ?? "")
    }
  });

  response.status(201).json(note);
};

const discardDraft = async (
  request: Request,
  response: Response,
  dependencies: AppDependencies
) => {
  const result = await dependencies.discardDraftUseCase.execute({
    draftId: String(request.body.draftId ?? ""),
    visitId: String(request.body.visitId ?? ""),
    userRole: request.context.userRole
  });

  response.status(200).json(result);
};

export const workspaceController = {
  getWorkspace,
  generateDraft,
  saveFinalNote,
  discardDraft
};
