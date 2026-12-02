import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ContactError, ContactService, buildPayload } from './contact.service';
import { ProjectRequest } from './project-form.model';

const REQUEST: ProjectRequest = {
  services: ['agents', 'integration'],
  budget: '25k-75k',
  timeline: null,
  message: 'We want an assistant that answers order questions.',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: ''
};

const ENDPOINT = 'https://formsubmit.co/ajax/inbox@example.com';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('buildPayload', () => {
  it('turns stable values back into readable English labels', () => {
    const payload = buildPayload(REQUEST, 'de');

    expect(payload['Looking for']).toBe('AI agents and assistants, Connecting our systems');
    expect(payload['Budget']).toBe('€25k–75k');
    expect(payload['Timeline']).toBe('Not specified');
    expect(payload['Company']).toBe('Not specified');
    expect(payload['Site language']).toBe('de');
  });

  it('sets the subject and lets the inbox reply straight to the visitor', () => {
    const payload = buildPayload({ ...REQUEST, company: 'Analytical Engines' }, 'en');

    expect(payload['_subject']).toBe('New project request from Ada Lovelace (Analytical Engines)');
    expect(payload['email']).toBe('ada@example.com');
    expect(payload['_replyto']).toBe('ada@example.com');
    expect(payload['_template']).toBe('table');
  });
});

describe('ContactService', () => {
  let service: ContactService;
  let fetchSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContactService);
    window.__GEMINI_CONTACT__ = { endpoint: ENDPOINT };
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => delete window.__GEMINI_CONTACT__);

  it('posts the payload as JSON to the configured endpoint', async () => {
    fetchSpy.and.resolveTo(jsonResponse({ success: 'true' }));

    await service.send(REQUEST, 'en');

    const [url, init] = fetchSpy.calls.mostRecent().args as [string, RequestInit];
    expect(url).toBe(ENDPOINT);
    expect(init.method).toBe('POST');
    expect(init.keepalive).toBeTrue();
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({
      ...buildPayload(REQUEST, 'en'),
      _url: `${window.location.origin}${window.location.pathname}`
    });
  });

  it('uses a standard request when the body exceeds the browser keepalive byte limit', async () => {
    fetchSpy.and.resolveTo(jsonResponse({ success: true }));

    await service.send({ ...REQUEST, message: 'ä'.repeat(32 * 1024) }, 'en');

    const init = fetchSpy.calls.mostRecent().args[1] as RequestInit;
    expect(init.keepalive).toBeFalse();
  });

  it('rejects when the relay answers with success "false"', async () => {
    fetchSpy.and.resolveTo(jsonResponse({ success: 'false', message: 'This form needs Activation.' }));

    await expectAsync(service.send(REQUEST, 'en')).toBeRejectedWith(
      jasmine.objectContaining({ reason: 'rejected', message: 'This form needs Activation.' })
    );
  });

  it('rejects on an error status', async () => {
    fetchSpy.and.resolveTo(jsonResponse({}, 500));
    await expectAsync(service.send(REQUEST, 'en')).toBeRejectedWithError(ContactError);
  });

  it('rejects a successful HTTP status without a delivery confirmation', async () => {
    fetchSpy.and.resolveTo(new Response('<html>Service unavailable</html>'));
    await expectAsync(service.send(REQUEST, 'en')).toBeRejectedWith(
      jasmine.objectContaining({ reason: 'rejected' })
    );
  });

  it('waits for a relay confirmation that arrives after the old deadline', fakeAsync(() => {
    fetchSpy.and.callFake(async () => ({
      ok: true,
      json: () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 45_000))
    }));
    const sent = jasmine.createSpy('sent');

    void service.send(REQUEST, 'en').then(sent);
    tick(20_000);
    expect(sent).not.toHaveBeenCalled();
    tick(25_000);
    expect(sent).toHaveBeenCalledTimes(1);
  }));

  it('times out when the body stalls after the headers arrive', fakeAsync(() => {
    fetchSpy.and.callFake(async (_url: string, { signal }: RequestInit) => ({
      ok: true,
      json: () => new Promise((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason), { once: true });
      })
    }));
    const failed = jasmine.createSpy('failed');

    void service.send(REQUEST, 'en').catch(failed);
    tick(90_000);
    expect(failed).toHaveBeenCalledOnceWith(jasmine.objectContaining({ reason: 'timeout' }));
  }));

  it('rejects when the network fails', async () => {
    fetchSpy.and.rejectWith(new TypeError('Failed to fetch'));
    await expectAsync(service.send(REQUEST, 'en')).toBeRejectedWith(jasmine.objectContaining({ reason: 'network' }));
  });

  it('refuses to send without an endpoint', async () => {
    window.__GEMINI_CONTACT__ = { endpoint: '  ' };
    await expectAsync(service.send(REQUEST, 'en')).toBeRejectedWith(
      jasmine.objectContaining({ reason: 'not_configured' })
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
