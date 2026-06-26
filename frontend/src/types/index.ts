export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: 'admin' | 'operator' | 'auditor';
  department?: string;
  is_active: boolean;
}

export interface UserPermissions {
  id: string;
  username: string;
  role: 'admin' | 'operator' | 'auditor';
  permissions: string[];
}

export interface AuthState {
  user: UserPermissions | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

export interface VerificationStatus {
  biometric: boolean;
  demographic: boolean;
  document: boolean;
  qr: boolean;
}

export interface AadhaarRecord {
  id: string;
  aadhaar_number: string; // Masked XXXX-XXXX-1234
  name: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  district?: string;
  state?: string;
  pincode?: string;
  mobile_number?: string;
  email?: string;
  father_name?: string;
  photo_url?: string;
  verification_status: VerificationStatus;
  verification_score: number;
  fraud_status: 'clean' | 'suspicious' | 'fraudulent' | 'under_review';
  fraud_score: number;
  last_verified_at?: string;
  enrollment_number?: string;
  enrollment_date?: string;
  version: number;
}

export interface CheckResultItem {
  check_type: string;
  check_name: string;
  passed: boolean;
  score: number;
  details: Record<string, any>;
  evidence?: string[];
}

export interface FraudDashboardStats {
  total_records: number;
  fraud_stats: {
    clean: number;
    suspicious: number;
    fraudulent: number;
    under_review: number;
  };
  monthly_trend: Array<{
    month: string;
    total_verifications: number;
    fraud_detected: number;
  }>;
  top_fraud_patterns: Array<{
    pattern: string;
    count: number;
    severity: string;
  }>;
  state_wise_fraud: Array<{
    state: string;
    fraud_count: number;
    total_count: number;
  }>;
}

export interface FraudPattern {
  id: string;
  pattern_name: string;
  pattern_description?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detection_rules: Record<string, any>;
  is_active: boolean;
}
