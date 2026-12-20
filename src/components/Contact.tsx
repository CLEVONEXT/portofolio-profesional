import { useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';
import { ArrowUpRight, Check } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import { SITE } from '../data/portfolio';
import { supabase } from '../lib/supabase';

interface ContactProps {
  lang: Lang;
}

const INPUT =
  'mt-1.5 w-full rounded-xl border border-[#E5E3DD] bg-[#F6F5F1] px-4 py-3 text-sm text-[#191919] placeholder:text-[#8A8A86] focus:border-[#191919] focus:outline-none dark:border-[#303133] dark:bg-[#151617] dark:text-[#F5F5F3] dark:placeholder:text-[#777875] dark:focus:border-[#F5F5F3]';

const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;
const isEmailJsConfigured = Boolean(emailJsServiceId && emailJsTemplateId && emailJsPublicKey);

export function Contact({ lang }: ContactProps) {
  const copy = UI_COPY[lang].contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'validation-error' | 'send-error' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus('validation-error');
      return;
    }

    setStatus('sending');
    let stored = false;

    // Persist to Supabase when configured so the admin panel can read messages.
    if (supabase) {
      const { error } = await supabase
        .from('portfolio_messages')
        .insert({ name: trimmedName, email: trimmedEmail, message: trimmedMessage });
      if (error) {
        console.warn('Message not stored:', error.message);
      } else {
        stored = true;
      }
    }

    if (isEmailJsConfigured) {
      try {
        await emailjs.send(
          emailJsServiceId!,
          emailJsTemplateId!,
          {
            from_name: trimmedName,
            from_email: trimmedEmail,
            to_email: SITE.email,
            message: trimmedMessage,
            reply_to: trimmedEmail,
          },
          { publicKey: emailJsPublicKey! }
        );
      } catch (error) {
        console.warn('EmailJS send failed:', error);
        setStatus('send-error');
        return;
      }
    } else if (!stored) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
      const body = encodeURIComponent(
        `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`
      );
      window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    }

    setStatus('sent');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section
      id="contact"
      className="bg-[#ECEBE6] py-20 text-[#191919] dark:bg-[#151617] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="meta-label">{copy.eyebrow}</span>
            <h2 className="mt-3 text-[2rem] leading-[1.12] font-semibold tracking-[-0.025em] text-[#191919] dark:text-[#F5F5F3] sm:text-[2.6rem]">
              {copy.headlineStart}{' '}
              <span className="text-[#686868] dark:text-[#A5A5A3]">{copy.headlineItalic}</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
              {copy.subtitle}
            </p>

            <div className="mt-8 space-y-5">
              <div>
                <span className="meta-label">{copy.emailLabel}</span>
                <a
                  href={`mailto:${SITE.email}`}
                  className="mt-1 block text-lg font-medium text-[#191919] transition-colors hover:underline hover:underline-offset-4 dark:text-[#F5F5F3]"
                >
                  {SITE.email}
                </a>
              </div>

              <div>
                <span className="meta-label">{copy.socialLabel}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SITE.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
                    >
                      {social.label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 sm:p-7 dark:border-[#303133] dark:bg-[#1B1C1E]"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#191919] dark:text-[#F5F5F3]"
                  >
                    {copy.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.namePlaceholder}
                    className={INPUT}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#191919] dark:text-[#F5F5F3]"
                  >
                    {copy.emailInputLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className={INPUT}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#191919] dark:text-[#F5F5F3]"
                >
                  {copy.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={copy.messagePlaceholder}
                  className={`${INPUT} resize-y`}
                />
              </div>

              {(status === 'validation-error' || status === 'send-error') && (
                <p role="alert" className="mt-3 text-sm text-red-500 dark:text-red-400">
                  {status === 'validation-error' ? copy.errorEmpty : copy.sendError}
                </p>
              )}

              {status === 'sent' && (
                <p role="status" className="mt-3 flex items-center gap-2 text-sm font-medium text-[#191919] dark:text-[#F5F5F3]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {copy.sentStatus}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#8A8A86] dark:text-[#777875]">
                  {isEmailJsConfigured
                    ? copy.directSendHint
                    : supabase
                      ? copy.storedHint
                      : copy.mailHint}
                </span>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#191919] px-6 py-3 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] disabled:opacity-60 dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                >
                  {status === 'sending' ? copy.sending : copy.submitBtn}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
