import { useState, type FormEvent } from "react";
import {
  ShieldCheck,
  Mail,
  MessageSquare,
  Send,
  Info,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { submitContactMessage } from "../services/contactApi";
import { ApiRequestError } from "../services/api";

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSuccess("");
    setError("");

    if (
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (message.trim().length < 10) {
      setError(
        "Please provide a message containing at least 10 characters."
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      setSuccess(
        `${response.message} Reference ID: #${response.contact_id}`
      );

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError(
          "Unable to submit your feedback. Please check your connection and try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-accent-strong">
            <MessageSquare size={17} />
            Support
          </div>

          <h1 className="font-display text-2xl font-semibold text-ink">
            Contact Us
          </h1>

          <p className="mt-2 text-sm text-ink-muted">
            Learn more about AI-IWSAP, share feedback, or report an issue.
          </p>
        </div>

        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-strong">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-ink">
                About AI-IWSAP
              </h2>

              <p className="mt-2 text-sm leading-6 text-ink-muted">
                AI-powered Intelligent Web Security Assessment Platform
                (AI-IWSAP) is a web security assessment platform designed
                to identify common website security weaknesses and help
                users understand their security posture.
              </p>

              <p className="mt-3 text-sm leading-6 text-ink-muted">
                The platform combines automated security checks,
                risk-based scoring, detailed findings, assessment reports,
                and AI-assisted security explanations.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-border bg-surface p-6">
            <Mail size={22} className="text-accent-strong" />

            <h2 className="mt-3 font-semibold text-ink">
              Technical Support
            </h2>

            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Experiencing an issue while scanning a website, viewing
              findings, generating reports, or using another platform
              feature? Use the feedback form to describe the problem.
            </p>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <MessageSquare size={22} className="text-accent-strong" />

            <h2 className="mt-3 font-semibold text-ink">
              Suggestions & Feedback
            </h2>

            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Share suggestions, report unexpected behaviour, or recommend
              improvements that could make AI-IWSAP more useful.
            </p>
          </section>
        </div>

        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-ink">
              Send Feedback
            </h2>

            <p className="mt-1 text-sm text-ink-muted">
              Complete the form below to submit your feedback.
            </p>
          </div>

          {success && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-success bg-success-muted p-3 text-sm text-success">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-critical bg-critical-muted p-3 text-sm text-critical">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">
                  Your Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  maxLength={100}
                  className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-accent-strong"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  maxLength={254}
                  className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-accent-strong"
                  required
                  disabled={submitting}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                Subject
              </label>

              <input
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="What is this regarding?"
                maxLength={150}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-accent-strong"
                required
                disabled={submitting}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                Message
              </label>

              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Describe your question, issue, or suggestion..."
                rows={5}
                maxLength={3000}
                className="w-full resize-y rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-accent-strong"
                required
                disabled={submitting}
              />

              <p className="mt-1 text-right text-xs text-ink-faint">
                {message.length}/3000 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={16} />
              {submitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </section>

        <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
          <Info size={19} className="mt-0.5 shrink-0 text-ink-faint" />

          <p className="text-xs leading-5 text-ink-muted">
            Your feedback is securely submitted to the AI-IWSAP backend
            and stored in the database. Each submission is associated
            with your account.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}