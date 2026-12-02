# Whisk Launch & Legal Compliance Checklist

**Effective Date:** November 17, 2026  
**Entity:** Coleman & Co. Holdings LLC, operator of Whisk  
**Compliance Contact:** privacy@whisk.travel  

Internal operational checklist for production deployments on **Firebase Hosting** and **Google AI Studio**.

| Domain | Action Item | Verification |
| :--- | :--- | :--- |
| **Legal Placement & Consent** | Serve `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/ugc`, `/legal/refunds`, and `/legal/disclaimer` + `/api/legal/:docId`; enforce clickwrap acceptance on signup, OAuth onboarding, and Passport checkout. | Implemented |
| **Authentication & OAuth** | Verify Firebase Auth Email/Password, Username, Google OAuth, and Apple Sign-In flows record consent before activating user profiles. | Implemented |
| **Firestore Rules & PII Isolation** | Keep user emails segregated in `/users/{uid}/private/info` (`allow list: if false;`), require `legalConsentVersion` & `legalConsentAcceptedAt` on new profile creation in `firestore.rules`. | Implemented |
| **Encryption & Secrets** | Enforce HTTPS/TLS; keep `GEMINI_API_KEY` and Firebase Admin credentials server-side only. | Implemented |
| **GDPR & CCPA Readiness** | Honor Global Privacy Control (`navigator.globalPrivacyControl`), provide cookie/privacy choices controls and `privacy@whisk.travel` opt-out workflow. | Implemented |

## Operator details awaiting owner confirmation (internal, not published)

The public legal documents now name **Coleman & Co. Holdings LLC, operator of Whisk**. These facts were not confirmed and are deliberately **not** in any public document yet. Fill them in and have counsel review before publishing further policy changes:

- [ ] State / jurisdiction of formation of Coleman & Co. Holdings LLC: `TODO(owner): ________________`
- [ ] Legal business / notice address: `TODO(owner): ________________`
- [ ] Governing law and dispute venue: `TODO(owner): ________________` (Terms, Privacy, Cookies, UGC, Refunds and Disclaimer still name **California** law; Terms still names JAMS/AAA arbitration in **San Francisco County, California**. Left unchanged on purpose: a legal choice, not a find-and-replace.)
- [ ] Liability clauses name "officers, directors, employees" (corporate terms); confirm the right wording for an LLC (e.g. members, managers).
- [ ] Effective date / `LEGAL_VERSION` bump and whether users must re-accept or be notified (left at 2026-11-17).
