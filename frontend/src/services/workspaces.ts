import type { Workspace, WorkspaceDetail } from "../types/Types";
import { request } from "./http";

export const fetchWorkspaces = () => request<Workspace[]>("/workspace/listOfWorkspaces");

export const fetchWorkspaceById = (id: number) =>
  request<WorkspaceDetail>(`/workspace/getWorkspaceById/${id}`);
