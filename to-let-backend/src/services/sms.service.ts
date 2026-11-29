import type { FastifyBaseLogger } from 'fastify';
import { env } from '../config/env.js';
import {
  SmsTemplates,
  renderSmsTemplate,
  type SmsTemplateMap,
  type SmsTemplateName,
} from './sms.templates.js';

export * from './sms.templates.js';

export interface ISmsProvider {
  sendSms(to: string, message: string): Promise<boolean>;
}

/**
 * Normalizes phone numbers to standard format for RegisterCamp (Bangladesh).
 * Strips whitespace, hyphens, and brackets.
 * Strips leading '+'.
 * If the number is an 11-digit local BD number starting with '01' (e.g. 01712345678), prepends '88'.
 */
export function normalizePhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1);
  }
  if (/^01\d{9}$/.test(cleaned)) {
    cleaned = `88${cleaned}`;
  }
  return cleaned;
}

export class RegisterCampSmsProvider implements ISmsProvider {
  constructor(
    private apiToken: string,
    private senderId: string,
    private apiUrl: string,
    private logger: FastifyBaseLogger,
  ) {}

  async sendSms(to: string, message: string): Promise<boolean> {
    const recipient = normalizePhoneNumber(to);
    try {
      const sendData = new URLSearchParams();
      sendData.append('token', this.apiToken);
      sendData.append('sender_id', this.senderId);
      sendData.append('recipient', recipient);
      sendData.append('message', message);
      sendData.append('transtype', 'T');

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: sendData.toString(),
      });

      const responseText = await response.text();

      if (!response.ok) {
        this.logger.error(
          { status: response.status, responseText, recipient },
          'RegisterCamp SMS dispatch failed with HTTP error',
        );
        return false;
      }

      // Check if response contains an error or failure message
      try {
        const json = JSON.parse(responseText);
        if (json.status === 'error' || json.status === 'failed' || json.error) {
          this.logger.error(
            { json, recipient },
            'RegisterCamp SMS dispatch failed: provider reported error',
          );
          return false;
        }
      } catch {
        if (
          responseText.toLowerCase().includes('error') ||
          responseText.toLowerCase().includes('invalid')
        ) {
          this.logger.error(
            { responseText, recipient },
            'RegisterCamp SMS dispatch returned error response',
          );
          return false;
        }
      }

      this.logger.info(
        { recipient, response: responseText },
        'SMS dispatched successfully via RegisterCamp',
      );
      return true;
    } catch (err) {
      this.logger.error({ err, recipient }, 'Error dispatching SMS via RegisterCamp');
      return false;
    }
  }
}

export class MockSmsProvider implements ISmsProvider {
  constructor(private logger: FastifyBaseLogger) {}

  async sendSms(to: string, message: string): Promise<boolean> {
    const recipient = normalizePhoneNumber(to);
    this.logger.info(
      { to, recipient, message },
      `[SMS SERVICE] [MOCK] Delivered SMS to ${recipient} (original: ${to}): "${message}"`,
    );
    return true;
  }
}

export class SmsService {
  private provider: ISmsProvider;

  constructor(private logger: FastifyBaseLogger, provider?: ISmsProvider) {
    if (provider) {
      this.provider = provider;
    } else if (
      process.env.NODE_ENV !== 'test' &&
      env.NODE_ENV !== 'test' &&
      env.REGISTERCAMP_API_TOKEN &&
      env.REGISTERCAMP_SENDER_ID
    ) {
      this.logger.info('Initializing RegisterCamp SMS Provider');
      this.provider = new RegisterCampSmsProvider(
        env.REGISTERCAMP_API_TOKEN,
        env.REGISTERCAMP_SENDER_ID,
        env.REGISTERCAMP_API_URL,
        logger,
      );
    } else {
      this.logger.info('Initializing Mock SMS Provider (Development/Testing)');
      this.provider = new MockSmsProvider(logger);
    }
  }

  /**
   * Dispatches user registration & phone verification OTP code.
   */
  async sendRegistrationOtp(phone: string, otp: string): Promise<boolean> {
    const minutes = Math.floor(env.OTP_EXPIRY_SECONDS / 60);
    const message = SmsTemplates.registrationOtp({
      otp,
      expiryMinutes: minutes,
    });
    return this.sendSms(phone, message);
  }

  /**
   * Alias for sendRegistrationOtp to preserve compatibility with auth registration & resend OTP.
   */
  async sendOtp(phone: string, otp: string): Promise<boolean> {
    return this.sendRegistrationOtp(phone, otp);
  }

  /**
   * Dispatches password reset OTP code.
   */
  async sendPasswordResetOtp(phone: string, otp: string): Promise<boolean> {
    const minutes = Math.floor(env.OTP_EXPIRY_SECONDS / 60);
    const message = SmsTemplates.passwordResetOtp({
      otp,
      expiryMinutes: minutes,
    });
    return this.sendSms(phone, message);
  }

  async sendTemplate<T extends SmsTemplateName>(
    phone: string,
    templateName: T,
    params: SmsTemplateMap[T],
  ): Promise<boolean> {
    const message = renderSmsTemplate(templateName, params);
    return this.sendSms(phone, message);
  }

  async sendSms(phone: string, message: string): Promise<boolean> {
    return this.provider.sendSms(phone, message);
  }
}
