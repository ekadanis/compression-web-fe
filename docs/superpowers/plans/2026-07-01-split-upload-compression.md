# Split Upload Compression Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split upload routes by media type and make compression form follow file type automatically.

**Architecture:** Keep existing pages. `UploadPage` receives media type prop from route. `CompressionConfigPage` fetches file detail and derives fields from `file.type`.

**Tech Stack:** React 19, React Router, TypeScript, Vite, existing API clients.

---

### Task 1: Routes And Sidebar

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/AppLayout.tsx`
- Modify: `src/pages/DashboardPage.tsx`

- [ ] Add `/upload/video` and `/upload/audio` routes with typed `UploadPage` props.
- [ ] Redirect `/upload` to `/upload/video`.
- [ ] Replace sidebar `Upload` link with `Upload Video` and `Upload Audio`.
- [ ] Point generic dashboard upload buttons to `/upload/video`.

### Task 2: Mode-Specific Upload

**Files:**
- Modify: `src/pages/UploadPage.tsx`

- [ ] Add `mediaType` prop.
- [ ] Split allowlists, accept strings, copy, icon, and labels by mode.
- [ ] Validate selected file against current mode only.
- [ ] Keep successful upload navigation to `/files/:id`.

### Task 3: File-Type Compression Form

**Files:**
- Modify: `src/pages/CompressionConfigPage.tsx`

- [ ] Fetch file detail using `filesApi.get(fileId)`.
- [ ] Derive `mediaType` from `file.type`.
- [ ] Remove manual video/audio selector.
- [ ] Reset form defaults after file type is known.
- [ ] Submit existing API payload with fields matching derived media type.

### Task 4: Verification

**Files:**
- None

- [ ] Run `npm run build`.
- [ ] Fix TypeScript or build errors.
- [ ] Inspect changed files with `git diff -- src/App.tsx src/components/AppLayout.tsx src/pages/DashboardPage.tsx src/pages/UploadPage.tsx src/pages/CompressionConfigPage.tsx`.
