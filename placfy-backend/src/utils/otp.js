import bcrypt from 'bcryptjs';

export const generateOtp = (len = 6) => {
  const code = Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
  return code;
};

export const hashOtp = async (code) => bcrypt.hash(code, 10);
export const compareOtp = async (code, hash) => bcrypt.compare(code, hash);

export const otpExpiresAt = (mins = 10) => new Date(Date.now() + mins * 60 * 1000);
