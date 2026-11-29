/**
 * Standardized SMS Templates for To-Let Backend
 * Restricted strictly to user registration OTP and password reset OTP.
 */

export const DEFAULT_APP_NAME = 'To-Let';

export interface RegistrationOtpTemplateParams {
  otp: string;
  expiryMinutes?: number;
  appName?: string;
}

export interface PasswordResetOtpTemplateParams {
  otp: string;
  expiryMinutes?: number;
  appName?: string;
}

export interface SmsTemplateMap {
  registrationOtp: RegistrationOtpTemplateParams;
  passwordResetOtp: PasswordResetOtpTemplateParams;
}

export type SmsTemplateName = keyof SmsTemplateMap;

export const SmsTemplates = {
  /**
   * User Registration & Phone Verification OTP
   * Example: "Your To-Let verification code is: 123456. Valid for 10 minutes. Do not share this code."
   */
  registrationOtp(params: RegistrationOtpTemplateParams): string {
    const app = params.appName || DEFAULT_APP_NAME;
    const expiry = params.expiryMinutes ? ` Valid for ${params.expiryMinutes} minutes.` : '';
    return `Your ${app} verification code is: ${params.otp}.${expiry} Do not share this code.`;
  },

  /**
   * Password Reset OTP
   * Example: "Your To-Let password reset code is: 123456. Valid for 10 minutes. Do not share this code."
   */
  passwordResetOtp(params: PasswordResetOtpTemplateParams): string {
    const app = params.appName || DEFAULT_APP_NAME;
    const expiry = params.expiryMinutes ? ` Valid for ${params.expiryMinutes} minutes.` : '';
    return `Your ${app} password reset code is: ${params.otp}.${expiry} Do not share this code.`;
  },
};

/**
 * Type-safe helper to render registered SMS templates
 */
export function renderSmsTemplate<T extends SmsTemplateName>(
  templateName: T,
  params: SmsTemplateMap[T],
): string {
  const renderer = SmsTemplates[templateName];
  if (!renderer) {
    throw new Error(`Unknown SMS template: ${templateName}`);
  }
  return renderer(params);
}

