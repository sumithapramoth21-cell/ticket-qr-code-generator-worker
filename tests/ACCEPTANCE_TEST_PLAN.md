# Acceptance Test Plan

Write these tests before implementation using Jest or Vitest. The initial test run should fail because the implementation does not exist yet. Do not weaken an assertion to make a test pass.

## Test groups

### Interface and happy path

1. Renders a clearly labeled ticket creation interface.
2. Focus order reaches every interactive element with the keyboard.
3. Valid submission sends the expected normalized payload.
4. Successful creation renders the ticket number and QR output.
5. Successful primary action logs exactly `[Analytics] User interacted with Ticket QR Code Generator Worker`.

### Empty states

6. An empty ticket response renders `No data found` and a useful next action.
7. An empty search response does not render a blank panel.

### Loading and slow connectivity

8. A pending asynchronous request renders a visible loading indicator.
9. A pending request exposes an understandable busy status to assistive technology.
10. A timeout preserves form values and offers retry.

### Invalid input

11. Missing required fields prevent submission.
12. Malformed ticket type is rejected.
13. Quantity outside 1 to 100 is rejected.
14. Invalid timestamp is rejected.
15. Invalid fields have a red visual treatment, text explanation, and accessible association.
16. Validation errors are announced in an accessible summary or status region.

### Offline and duplicate protection

17. Offline state is visible and does not claim the ticket was created.
18. Retry reuses the same idempotency key.
19. Repeated submission cannot create duplicate tickets.
20. An uncertain response checks the idempotency result before creating again.

### Security

21. User-controlled notes are sanitized before entering application state.
22. Rendered notes cannot execute markup or script content.
23. QR payload does not contain sensitive personal data.
24. API errors do not expose stack traces, secrets, or unsanitized input.

### Accessibility and design

25. All controls have accessible names.
26. Focus indicators are visible.
27. The flow works without a mouse.
28. Status is not communicated by color alone.
29. Automated accessibility checks meet the project target.
30. Spacing and colors use centralized design tokens only.

## Manual browser checks

- Throttle the browser to a slow 3G profile.
- Toggle offline mode before and during submission.
- Submit blank, malformed, and boundary values.
- Navigate the complete flow with Tab, Shift+Tab, Enter, and Space.
- Confirm that empty lists and search results show a message.
- Inspect the console for the exact analytics line after success.
- Run Lighthouse accessibility and investigate every finding.

## Quality gate

Do not start feature implementation until this plan has been reviewed and converted into executable tests. After implementation, require linting with zero warnings and repeat the manual unhappy-path checks.
