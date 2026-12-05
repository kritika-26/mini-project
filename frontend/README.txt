PLANTORIX FRONTEND - PHASE 1 PATCH

Apply:
1. Extract this ZIP into your existing Plantorix folder (the folder that contains frontend).
2. Allow Windows to merge/replace the files when prompted.
3. In VS Code terminal:
   cd frontend
   npm run build

This patch:
- Restores missing TypeScript interfaces used by the current Antigravity UI.
- Restores clearly labelled illustrative preview data used by Overview/Patients/Reports and legacy charts.
- Adds Vite client environment typings for import.meta.env.

Important:
- This is a Phase 1 compatibility/build patch, not the final backend integration.
- Legacy pressure preview values remain synthetic and are labelled as preview data. Do not present them as real sensor measurements.
- The real backend API service is not changed.
- Do not replace the original backend.
