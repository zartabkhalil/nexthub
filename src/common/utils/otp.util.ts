import { randomInt } from 'node:crypto';

export function generateOtp() {
  const otp = randomInt(100000, 1000000);
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  return {
    otp: otp.toString(),
    otpExpiry,
  };
}
