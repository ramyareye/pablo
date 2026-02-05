# Security

This project handles sensitive human rights documentation. Safety of submitters and integrity of evidence are primary requirements.

## Principles (from provided materials)
- Independent, nonpartisan, evidence-based.
- Documentation preserves truth and supports accountability.
- Protects submitters and victims; safety comes first.

## Submission Safety Requirements
- Allow fully anonymous submissions (recommended default).
- Optional encrypted contact for follow-up.
- Identified submissions only when explicitly chosen.
- No IP logging or metadata collection beyond what is essential.
- Clear warnings about risks before submission.

## Data Protection
- Encrypt data in transit and at rest.
- Separate identity/contact info from evidence payloads.
- Least-privilege access for reviewers; audit all access.
- Secure storage for documents, media, and testimony.

## Evidence Integrity
- Maintain chain-of-custody metadata.
- Verify materials before publication.
- Preserve originals and immutable hashes.

## Content & Publishing
- Review all submissions before publication.
- Avoid exposing sensitive identities unless consented and legally safe.
- Redact personal data in public outputs by default.

## Platform Controls
- No unsafe code execution or dynamic evaluation.
- Strict input validation and content-type checks.
- Conservative CORS settings; only allow required origins.

## Operational Security
- Incident response plan and breach notification steps.
- Backup and disaster recovery with encrypted storage.
- Regular security reviews and access revocation.
