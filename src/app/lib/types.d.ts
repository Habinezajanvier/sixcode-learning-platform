type UserRole = "student" | "mentor" | "admin";

interface IUser {
  id: number;
  firstName: string;
  lastName: string;
  /** Composed client-side from the name parts — list payloads omit it. */
  fullName?: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface IPaginationFilters {
  page: number;
  limit: number;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ServerResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedResult<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

interface ErrorDetail {
  field?: string;
  message: string;
}

interface BackendError {
  error: {
    code: string;
    message: string;
    statusCode: number;
    details?: ErrorDetail[];
  };
}

interface AppError {
  code: string;
  message: string;
  statusCode: number;
  details?: ErrorDetail[];
}

interface IAuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
}

interface IAuthSession {
  message?: string;
  access_token: string;
  refresh_token: string;
  user: IAuthUser;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RefreshPayload {
  refreshToken: string;
}

interface RefreshResult {
  access_token: string;
  refresh_token: string;
  user?: IAuthUser;
}

type RefreshResponse = ServerResponse<RefreshResult>;
