import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { AnalyticsService } from '../../core/analytics.service';
import { ContactComponent } from './contact.component';
import { ContactError, ContactService } from './contact.service';

describe('ContactComponent', () => {
  let fixture: ComponentFixture<ContactComponent>;
  let element: HTMLElement;
  let send: jasmine.Spy<ContactService['send']>;
  let capture: jasmine.Spy<AnalyticsService['capture']>;

  beforeEach(() => {
    send = jasmine.createSpy('send');
    capture = jasmine.createSpy('capture');
    TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [
        { provide: ContactService, useValue: { send } },
        { provide: AnalyticsService, useValue: { capture } }
      ]
    });

    fixture = TestBed.createComponent(ContactComponent);
    element = fixture.nativeElement;
    const { model } = fixture.componentInstance;
    model.step.set(2);
    model.services.set(['agents']);
    model.message.set('We want an assistant that answers order questions.');
    model.name.set('Ada Lovelace');
    model.email.set('ada@example.com');
    model.company.set('Analytical Engines');
    fixture.detectChanges();
  });

  function submit(): void {
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
  }

  it('keeps a brief local and selectable when clipboard access is denied', fakeAsync(() => {
    const clipboard = spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('Denied'));
    element.querySelector<HTMLElement>('.draft summary')!.click();
    element.querySelector<HTMLButtonElement>('.draft button')!.click();
    flushMicrotasks();
    fixture.detectChanges();
    tick();
    const manual = element.querySelector<HTMLTextAreaElement>('.manual-copy')!;
    expect(manual.readOnly).toBeTrue();
    expect(manual.value).toContain('ada@example.com');
    expect(manual.value).toContain(fixture.componentInstance.model.message());
    expect(clipboard).toHaveBeenCalledWith(manual.value);
    expect(send).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  }));

  it('thanks the visitor immediately and records delivery only after confirmation', fakeAsync(() => {
    let confirm!: () => void;
    send.and.returnValue(new Promise<void>(resolve => { confirm = resolve; }));

    submit();

    expect(element.querySelector('h3')?.textContent).toContain('Thank you for your request');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Your request is being sent.');
    expect(element.querySelector('form')).toBeNull();
    expect(capture).not.toHaveBeenCalled();
    fixture.componentInstance.onSubmit();
    expect(send).toHaveBeenCalledTimes(1);

    confirm();
    flushMicrotasks();
    fixture.detectChanges();

    expect(element.querySelector('h3')?.textContent).toContain('Thank you for your request');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('ada@example.com');
    expect(element.querySelector('.sent-check')).not.toBeNull();
    expect(capture).toHaveBeenCalledWith('contact_form_submitted', {
      services: ['agents'], budget: 'not_specified', timeline: 'not_specified', language: 'en'
    });
    tick();
  }));

  it('restores the request and lets the visitor retry if background delivery fails', fakeAsync(() => {
    let reject!: (error: ContactError) => void;
    send.and.returnValue(new Promise<void>((_, fail) => { reject = fail; }));
    const request = fixture.componentInstance.model.toRequest();

    submit();
    tick();
    reject(new ContactError('Relay unavailable.', 'rejected'));
    flushMicrotasks();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('We couldn’t confirm your request.');
    expect(element.querySelector<HTMLInputElement>('#pf-email')?.value).toBe(request.email);
    expect(element.querySelector<HTMLButtonElement>('button[type="submit"]')?.textContent).toContain('Try again');
    expect(fixture.componentInstance.model.toRequest()).toEqual(request);
    expect(capture).toHaveBeenCalledWith('contact_form_failed', { reason: 'rejected' });

    send.and.resolveTo();
    submit();
    flushMicrotasks();
    fixture.detectChanges();

    expect(send.calls.allArgs()).toEqual([[request, 'en'], [request, 'en']]);
    expect(element.querySelector('.sent-check')).not.toBeNull();
    tick();
  }));
});
