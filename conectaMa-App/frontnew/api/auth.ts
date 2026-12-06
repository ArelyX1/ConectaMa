import { apiRequest } from './client';

export type SessionPerson = {
  uidperson: string;
  cname: string;
  cmiddlename: string | null;
  cmaternalsurname: string | null;
  cpaternalsurname: string | null;
  dbirthdate: string | null;
  nididentificationtype: number | null;
  cididentificationnumber: string | null;
  bisactive: boolean | null;
};

export type SessionUser = {
  uiduser: string;
  cusername: string;
  cemail: string;
  bisactive: boolean;
  bemailverified: boolean | null;
  tlatestaccess: string | null;
  tcreatedat: string | null;
  cphotourl: string | null;
  nidaccountprovider: number | null;
  person: SessionPerson;
};

export type Session = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  access_token_expires_at: string;
  refresh_token_expires_at: string;
  user: SessionUser;
  roles: string[];
  permissions: string[];
};

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  cname: string;
  cmiddlename?: string | null;
  cmaternalsurname: string;
  cpaternalsurname?: string | null;
  dbirthdate?: string | null;
  nididentificationtype: number;
  cididentificationnumber: string;
  nbirthplacegadm?: number | null;
  nresidenceplacegadm?: number | null;
  cusername: string;
  cemail: string;
  password: string;
  nidaccountprovider?: number | null;
  cphotourl?: string | null;
  role_name?: string;
};

export type MeResponse = {
  user: SessionUser;
  roles: string[];
  permissions: string[];
};

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<Session>('/auth/login', { method: 'POST', body: payload }),

  register: (payload: RegisterPayload) =>
    apiRequest<Session>('/auth/register', { method: 'POST', body: payload }),

  me: (accessToken: string) =>
    apiRequest<MeResponse>('/auth/me', { accessToken }),

  refresh: (refreshToken: string) =>
    apiRequest<Session>('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    }),

  logout: (accessToken: string, refreshToken?: string | null) =>
    apiRequest<{ success: boolean }>('/auth/logout', {
      method: 'POST',
      accessToken,
      body: refreshToken ? { refresh_token: refreshToken } : {},
    }),
};
