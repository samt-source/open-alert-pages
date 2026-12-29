# Audit records

Every published page gets one record, saved as JSON next to the page.

A record answers:

- **Who** published it (agency and person or role).
- **When** it was published and each time it was updated.
- **What** template and template version it used, with the filled-in values.
- **What the public saw:** a SHA-256 fingerprint of the published page, so anyone can later check the page was not changed without a new record.

Records follow the same idea as the Agent Action Audit Record (AAAR): tie the human decision to the exact output that went out. See https://github.com/samt-source/agent-action-audit-record

Example:

```json
{
  "record_version": "0.1",
  "page_id": "lynchburg-boil-water-2027-01-15",
  "template": { "id": "boil-water", "version": "unset" },
  "fields": { "area": "...", "until": "...", "agency": "..." },
  "published_by": { "agency": "...", "role": "Emergency Management Coordinator" },
  "published_at": "2027-01-15T08:05:00-05:00",
  "status": "active",
  "page_sha256": "sha256:..."
}
```
