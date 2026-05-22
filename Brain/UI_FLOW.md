# UI Flow

Initial side panel flow:

1. Agent enters or accepts a property address.
2. Agent clicks Search.
3. Mock property data is returned.
4. Data is normalized into `InsurancePropertyProfile`.
5. Insurance rules derive missing questions and warnings.
6. UI displays:
   - Property Summary.
   - ACORD 80 Prefill.
   - Missing Questions.
   - Risk Warnings.
   - Copy Summary.

Design principles:

- Compact 420px side-panel layout.
- Dense but readable data rows.
- Orange only for key action and attention states.
- Avoid decorative UI.
- Never hide unknowns.
