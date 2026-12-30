import { api } from "./api";

export interface ContactMessageRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessageResponse {
  success: boolean;
  message: string;
  contact_id: number;
}

export async function submitContactMessage(
  data: ContactMessageRequest
): Promise<ContactMessageResponse> {
  return api.post<ContactMessageResponse>(
    "/contact/",
    data
  );
}