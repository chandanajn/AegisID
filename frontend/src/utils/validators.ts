export const isValidAadhaar = (val: string): boolean => {
  return /^[0-9]{12}$/.test(val);
};

export const isValidMobile = (val: string): boolean => {
  return /^[0-9]{10}$/.test(val);
};

export const validatePassword = (pwd: string): { valid: boolean; error: string } => {
  if (pwd.length < 8) return { valid: false, error: 'Min 8 characters required' };
  if (!/[A-Z]/.test(pwd)) return { valid: false, error: 'At least 1 uppercase letter required' };
  if (!/[0-9]/.test(pwd)) return { valid: false, error: 'At least 1 number required' };
  if (!/[!@#$%^&*(),.?":{}|<>-_+=[\]\\/`~]/.test(pwd)) return { valid: false, error: 'At least 1 special character required' };
  return { valid: true, error: '' };
};
