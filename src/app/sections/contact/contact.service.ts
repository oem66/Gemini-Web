import { Injectable } from '@angular/core';
import { en } from '../../core/i18n/en';
import { ChoiceOption } from '../../core/i18n';
import { ProjectRequest } from './project-form.model';

// The relay can take well over 20 seconds to acknowledge a submission.
const REQUEST_TIMEOUT_MS = 90_000;
const KEEPALIVE_MAX_BYTES = 64 * 1024;

export class ContactError extends Error {
  constructor(
    message: string,
    readonly reason: 'not_configured' | 'network' | 'timeout' | 'rejected'
  ) {
    super(message);
    this.name = 'ContactError';
  }
}

/**
 * Builds the email body. Choice values are turned back into English labels so
 * the inbox always reads the same, whatever language the visitor used.
 */
export function buildPayload(request: ProjectRequest, language: string): Record<string, string> {
  const form = en.contact.form;
  const label = (options: ChoiceOption[], value: string | null) =>
    value === null ? 'Not specified' : options.find((option) => option.value === value)?.label ?? value;

  const subjectCompany = request.company ? ` (${request.company})` : '';

  return {
    Name: request.name,
    email: request.email,
    Company: request.company || 'Not specified',
    'Looking for': request.services.map((value) => label(form.services, value)).join(', '),
    Budget: label(form.budgets, request.budget),
    Timeline: label(form.timelines, request.timeline),
    Message: request.message,
    'Site language': language,
    _subject: `New project request from ${request.name}${subjectCompany}`,
    _replyto: request.email,
    _template: 'table',
    _captcha: 'false'
  };
}

/** Sends project requests to the inbox configured in assets/contact-config.js. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  endpoint(): string | null {
    const endpoint = typeof window === 'undefined' ? '' : window.__GEMINI_CONTACT__?.endpoint?.trim();
    return endpoint ? endpoint : null;
  }

  async send(request: ProjectRequest, language: string): Promise<void> {
    const endpoint = this.endpoint();
    if (!endpoint) {
      throw new ContactError('No contact endpoint is configured.', 'not_configured');
    }

    const { origin, pathname } = window.location;
    const body = JSON.stringify({ ...buildPayload(request, language), _url: `${origin}${pathname}` });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body,
        // Let the browser finish sending after navigation when the body fits its keepalive limit.
        keepalive: new Blob([body]).size <= KEEPALIVE_MAX_BYTES,
        signal: controller.signal
      });
      // FormSubmit also returns HTTP 200 for application-level failures and
      // can serve JSON as text/html, so require the explicit success flag.
      const result: { success?: string | boolean; message?: string } | null =
        await response.json().catch(() => null);
      if (!response.ok || (result?.success !== true && result?.success !== 'true')) {
        throw new ContactError(result?.message || `The server answered ${response.status}.`, 'rejected');
      }
    } catch (error) {
      if (controller.signal.aborted) {
        throw new ContactError('The request timed out.', 'timeout');
      }
      if (error instanceof ContactError) {
        throw error;
      }
      throw new ContactError('The request could not be sent.', 'network');
    } finally {
      clearTimeout(timer);
    }
  }
}
