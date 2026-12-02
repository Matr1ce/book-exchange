export type UserRole = "user" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface AdminUser extends User {
  createdAt: string;
  booksCount: number;
}

export interface BookOwner {
  id: number;
  name: string;
  email: string;
}

export interface Book {
  id: number;
  name: string;
  author: string;
  photo: string | null;
  userId: number;
  owner?: BookOwner;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedBooks {
  items: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BooksQueryParams {
  search?: string;
  sortBy?: "name" | "author" | "createdAt";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface OfferedBook {
  name: string;
  author: string;
}

export interface ExchangeItem {
  id: number;
  bookId: number;
  requesterId: number;
  ownerId: number;
  offeredBooks: OfferedBook[];
  createdAt: string;
  book?: { id: number; name: string; author: string; photo: string | null };
  requester?: BookOwner;
  owner?: BookOwner;
}

export interface UserProfile extends User {
  createdAt: string;
  booksCount: number;
  receivedExchanges: ExchangeItem[];
  sentExchanges: ExchangeItem[];
}

export interface ExchangeResponse {
  message: string;
  exchangeRequestId: number;
  previewUrl: string | null;
}

export interface ApiError {
  error: string;
}
