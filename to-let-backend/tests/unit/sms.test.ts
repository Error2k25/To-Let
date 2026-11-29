import { describe, it, expect } from 'vitest';
import {
  normalizePhoneNumber,
  renderSmsTemplate,
  SmsTemplates,
  MockSmsProvider,
  SmsService,
} from '../../src/services/sms.service.js';

describe('SMS Service & Phone Normalization Unit Tests', () => {
  describe('normalizePhoneNumber', () => {
    it('prepends 88 to 11-digit local Bangladeshi numbers starting with 01', () => {
      expect(normalizePhoneNumber('01712345678')).toBe('8801712345678');
      expect(normalizePhoneNumber('01812345678')).toBe('8801812345678');
      expect(normalizePhoneNumber('01912345678')).toBe('8801912345678');
    });

    it('strips leading + symbol', () => {
      expect(normalizePhoneNumber('+8801712345678')).toBe('8801712345678');
      expect(normalizePhoneNumber('+15551234567')).toBe('15551234567');
    });

    it('preserves numbers already having country code 880', () => {
      expect(normalizePhoneNumber('8809617171950')).toBe('8809617171950');
    });

    it('strips hyphens, whitespace, and parentheses', () => {
      expect(normalizePhoneNumber('019-1234-5678')).toBe('8801912345678');
      expect(normalizePhoneNumber('+880 1712 345678')).toBe('8801712345678');
      expect(normalizePhoneNumber('(017) 1234-5678')).toBe('8801712345678');
    });
  });

  describe('SmsTemplates & renderSmsTemplate', () => {
    it('renders registrationOtp template correctly', () => {
      const msg = renderSmsTemplate('registrationOtp', { otp: '123456', expiryMinutes: 10 });
      expect(msg).toContain('123456');
      expect(msg).toContain('10 minutes');
      expect(msg).toContain('verification code');

      const directMsg = SmsTemplates.registrationOtp({ otp: '654321', expiryMinutes: 5 });
      expect(directMsg).toContain('654321');
      expect(directMsg).toContain('5 minutes');
    });

    it('renders passwordResetOtp template correctly', () => {
      const msg = renderSmsTemplate('passwordResetOtp', { otp: '987654', expiryMinutes: 10 });
      expect(msg).toContain('987654');
      expect(msg).toContain('10 minutes');
      expect(msg).toContain('password reset');

      const directMsg = SmsTemplates.passwordResetOtp({ otp: '112233', expiryMinutes: 15 });
      expect(directMsg).toContain('112233');
      expect(directMsg).toContain('15 minutes');
    });
  });

  describe('MockSmsProvider & SmsService', () => {
    const mockLogger = {
      info: () => {},
      warn: () => {},
      error: () => {},
      debug: () => {},
      fatal: () => {},
      trace: () => {},
      silent: () => {},
      child: () => mockLogger,
      level: 'info',
    } as any;

    it('MockSmsProvider sends SMS and returns true', async () => {
      const provider = new MockSmsProvider(mockLogger);
      const result = await provider.sendSms('01712345678', 'Hello Bangladesh');
      expect(result).toBe(true);
    });

    it('SmsService dispatches registration and reset OTPs', async () => {
      const smsService = new SmsService(mockLogger, new MockSmsProvider(mockLogger));
      const regResult = await smsService.sendRegistrationOtp('01712345678', '123456');
      expect(regResult).toBe(true);

      const resetResult = await smsService.sendPasswordResetOtp('01712345678', '654321');
      expect(resetResult).toBe(true);

      const templateResult = await smsService.sendTemplate('01712345678', 'registrationOtp', {
        otp: '888888',
        expiryMinutes: 10,
      });
      expect(templateResult).toBe(true);
    });
  });
});
