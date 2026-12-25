import type { Workspace, WorkspaceDetail } from "../types/Types";
import { request } from "./http";

interface ApiWorkspace {
  id: number;
  name: string;
  address: string;
  description: string;
  hourlyPrice: number;
  capacity: number;
  openDays: string[];
  openingTime: string;
  closingTime: string;
  images: string[];
}

/** The current screens still use the old names. T-024 replaces them and removes this. */
const toWorkspace = ({ id, name, hourlyPrice, images, ...rest }: ApiWorkspace): Workspace => {
  const [mainImage = "", ...workspaceImages] = images;
  return { ...rest, id_workspace: id, workspaceName: name, pricePerHour: hourlyPrice, mainImage, workspaceImages };
};

export const fetchWorkspaces = async () => {
  const { items } = await request<{ items: ApiWorkspace[] }>("/workspaces?size=50");
  return items.map(toWorkspace);
};

export const fetchWorkspaceById = async (id: number): Promise<WorkspaceDetail> =>
  toWorkspace(await request<ApiWorkspace>(`/workspaces/${id}`));
