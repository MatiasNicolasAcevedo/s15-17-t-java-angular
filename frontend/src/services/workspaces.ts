import type { Workspace, WorkspaceDetail } from "../types/Types";
import { request } from "./http";

/** The server answers 204 when there are none. */
export const fetchWorkspaces = async () =>
  (await request<Workspace[] | null>("/workspace/listOfWorkspaces")) ?? [];

export const fetchWorkspaceById = (id: number) =>
  request<WorkspaceDetail>(`/workspace/getWorkspaceById/${id}`);
