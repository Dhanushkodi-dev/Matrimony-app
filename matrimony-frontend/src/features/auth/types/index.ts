export interface LoginPayload {
  emailOrPhone: string;
  password: string;
}

export interface RegisterPayload {
  phone: string;
  email?: string;
  password: string;
  role?: string;
  fullName?: string;
}

export interface VerifyOtpPayload {
  phone: string;
  otp: string;
}

export interface AuthResponse {
  accessToken?: string;
  user: {
    id: string;
    phone?: string;
    email?: string;
    role?: string;
    isVerified?: boolean;
    isPremium?: boolean;
  };
}
