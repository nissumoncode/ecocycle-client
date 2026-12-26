export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  phoneNumber?: string;
  image?: string;
  banned?: boolean;
  isActive?: boolean;
  requestCount?: number;
  createdAt?: string;
}
