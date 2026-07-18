# MyFSchool Frontend Agent Instructions

## Project Overview

MyFSchool Admin is a web application for school administrators and teachers.

The frontend is responsible for:

* Authentication.
* Dashboard statistics.
* Student management.
* Teacher management.
* Class management.
* Subject management.
* Timetable management.
* Grade management.
* Excel file import.
* Notifications.
* Reports.
* Audit and import history.

---

## Technology Stack

* Next.js 16
* React 19
* TypeScript
* App Router
* Tailwind CSS v4
* shadcn/ui
* Lucide React
* React Hook Form
* Zod
* TanStack Query
* TanStack Table
* Recharts
* pnpm

Do not introduce another UI framework or state-management library unless explicitly requested.

---

## Project Structure

Follow the existing project structure.

Recommended structure:

```text
src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── teachers/
│   │   ├── classes/
│   │   ├── subjects/
│   │   ├── timetables/
│   │   ├── grades/
│   │   ├── notifications/
│   │   ├── reports/
│   │   └── settings/
│   ├── api/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── students/
│   ├── teachers/
│   ├── classes/
│   ├── subjects/
│   ├── timetables/
│   └── grades/
│
├── hooks/
├── lib/
├── services/
├── types/
├── constants/
└── providers/
```

Do not create new folders when an appropriate existing folder already exists.

---

## General Engineering Rules

Before writing code:

* Inspect the existing codebase.
* Reuse existing components.
* Reuse existing utilities.
* Reuse existing types.
* Reuse existing API services.
* Follow existing naming and styling conventions.
* Avoid unnecessary abstractions.
* Avoid duplicate business logic.
* Keep implementations simple and production-ready.

Do not rewrite unrelated files.

Do not change the project architecture unless explicitly requested.

---

## TypeScript Rules

Use strict TypeScript.

Do not use `any` unless absolutely necessary.

Prefer:

```ts
type Student = {
  id: string;
  studentCode: string;
  fullName: string;
};
```

Avoid:

```ts
const student: any = {};
```

Use:

* `type` for object shapes and unions.
* `interface` only when extension or declaration merging is useful.
* Discriminated unions for complex state.
* Generic types when they improve reuse without reducing readability.

Do not duplicate API response types across multiple features.

---

## React Rules

Use functional components.

Prefer Server Components by default.

Add `"use client"` only when the component requires:

* React state.
* Effects.
* Browser APIs.
* Event handlers.
* Client-side form handling.
* TanStack Query hooks.
* Interactive UI components.

Do not convert an entire page to a Client Component when only one small child component needs client-side behavior.

Keep components focused on one responsibility.

Split large components when they become difficult to understand.

Avoid components longer than approximately 250 to 300 lines.

---

## Next.js Rules

Use the App Router.

Use route groups for organizing layouts:

```text
(auth)
(dashboard)
```

Use `loading.tsx`, `error.tsx`, and `not-found.tsx` where appropriate.

Use Server Components for initial data fetching when practical.

Use Route Handlers only when the frontend needs to proxy or transform backend requests.

Do not expose backend secrets or private environment variables to client components.

Only environment variables prefixed with `NEXT_PUBLIC_` may be used in browser code.

---

## Authentication

Authentication uses JWT-based backend authentication.

Do not store access tokens in:

* `localStorage`
* `sessionStorage`
* IndexedDB

Prefer secure HttpOnly cookies.

Server-only authentication helpers must remain in server-only modules.

Do not import modules using `next/headers` into Client Components.

Protected routes should be validated on the server where possible.

Do not rely only on hiding buttons for authorization.

UI permissions must reflect backend roles, but backend authorization remains the source of truth.

Main roles:

### ADMIN

ADMIN users may:

* Manage users.
* Manage students.
* Manage teachers.
* Manage classes.
* Manage subjects.
* Import timetables.
* Import grades.
* View reports.
* View import history.
* View audit logs.
* Send school-wide notifications.

### TEACHER

TEACHER users may:

* View their timetable.
* View assigned classes.
* View assigned students.
* Enter and update grades for assigned subjects.
* Send notifications to assigned students or parents.

TEACHER users must not see or access unrelated administrative features.

---

## UI Design System

Use a modern school administration dashboard style.

Primary color:

```text
Orange
```

Recommended primary palette:

```css
--primary: #f97316;
--primary-hover: #ea580c;
--primary-light: #fff7ed;
```

Supporting colors:

```text
Background: #f8fafc
Surface: #ffffff
Text primary: #0f172a
Text secondary: #64748b
Border: #e2e8f0
Success: #16a34a
Warning: #f59e0b
Error: #dc2626
```

Use:

* White content surfaces.
* Orange navigation highlights.
* Rounded cards.
* Soft shadows.
* Spacious layouts.
* Clear typography.
* Consistent spacing.
* Responsive layouts.

Avoid:

* Heavy gradients.
* Excessive animations.
* Strong shadows.
* Too many border colors.
* Overcrowded dashboards.
* Multiple competing accent colors.

---

## Styling Rules

Use Tailwind CSS.

Use shadcn/ui components whenever practical.

Do not mix shadcn/ui with Material UI or Ant Design.

Use the existing `cn()` utility for conditional classes.

Example:

```tsx
<div
  className={cn(
    "rounded-xl border bg-white p-4",
    isActive && "border-orange-500 bg-orange-50"
  )}
/>
```

Avoid inline styles unless a value is truly dynamic.

Use shared design tokens instead of repeating hardcoded values throughout the project.

---

## Layout

The dashboard layout should include:

* Desktop sidebar.
* Mobile sidebar using `Sheet`.
* Top navigation bar.
* Page title.
* Breadcrumbs where useful.
* Main content area.
* User profile menu.
* Notification icon.

The sidebar should contain:

* Dashboard.
* Timetable.
* Grades.
* Students.
* Teachers.
* Classes.
* Subjects.
* Notifications.
* Reports.
* Settings.

The active navigation item should use the orange primary color.

---

## Components

Place generic UI primitives in:

```text
components/ui
```

Place reusable application components in:

```text
components/shared
```

Place layout components in:

```text
components/layout
```

Place feature-specific components inside their feature:

```text
features/grades/components
features/timetables/components
```

Do not place feature-specific business components in `components/ui`.

Recommended shared components:

* `PageHeader`
* `DataTable`
* `EmptyState`
* `ErrorState`
* `LoadingSkeleton`
* `ConfirmDialog`
* `ImportFileDialog`
* `SearchInput`
* `StatCard`
* `PaginationControls`

---

## Forms

Use:

* React Hook Form.
* Zod.
* `@hookform/resolvers`.

All important forms must have schema validation.

Example:

```ts
const loginSchema = z.object({
  username: z.string().min(1, "Tên đăng nhập là bắt buộc"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});
```

Show validation messages near the corresponding field.

Disable the submit button while submitting.

Prevent duplicate submissions.

Show success and error feedback.

Do not manually manage every form input using separate `useState` calls when React Hook Form is appropriate.

---

## Server Data

Use TanStack Query for client-side server data.

Use it for:

* Fetching lists.
* Pagination.
* Filtering.
* Mutations.
* Cache management.
* Refetching after changes.
* Loading and error states.

Query keys must be structured and stable.

Example:

```ts
["grades", { classId, subjectId, semesterId, page }]
```

Do not use unclear query keys such as:

```ts
["data"]
```

After successful mutations, invalidate only the relevant queries.

Example:

```ts
queryClient.invalidateQueries({
  queryKey: ["grades"],
});
```

Do not use TanStack Query for local UI state such as:

* Sidebar visibility.
* Dialog visibility.
* Selected tab.
* Input values before submission.

Use React state for local UI state.

---

## API Services

Keep API calls outside page components.

Recommended structure:

```text
features/grades/api/get-grades.ts
features/grades/api/import-grades.ts
features/timetables/api/get-timetable.ts
```

Example:

```ts
export async function getGrades(
  params: GetGradesParams
): Promise<PageResponse<Grade>> {
  return apiClient.get("/grades", {
    params,
  });
}
```

Use a shared API client.

Handle:

* Base URL.
* Credentials.
* Content type.
* Standard error transformation.
* Unauthorized responses.

Do not duplicate fetch configuration in every component.

---

## API Response Handling

Use shared API response types.

Example:

```ts
export type ApiResponse<T> = {
  result: string;
  message?: string;
  data: T;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};
```

Do not expose raw backend response structures directly throughout the UI when a feature-specific mapping improves readability.

---

## Tables

Use TanStack Table for complex data tables.

Tables should support relevant features such as:

* Server-side pagination.
* Sorting.
* Filtering.
* Search.
* Column visibility.
* Loading state.
* Empty state.
* Row actions.

Do not load the entire database dataset into the browser.

Use server-side pagination for large data.

Keep table columns in a separate file when the table is complex.

Example:

```text
features/grades/components/grade-table-columns.tsx
```

---

## Dashboard

The dashboard may display:

* Total students.
* Total teachers.
* Total classes.
* Total subjects.
* Recent notifications.
* Import history.
* Weekly activity.
* Attendance or grade statistics.

Use Recharts for charts.

Charts must include:

* Clear labels.
* Tooltips.
* Responsive sizing.
* Accessible descriptions.
* Empty-data handling.

Do not show decorative charts with meaningless data.

---

## Timetable

The timetable page should support:

* Selecting academic year.
* Selecting semester.
* Selecting grade level.
* Selecting class.
* Viewing lessons by day and period.
* Importing timetable files.
* Viewing import result.
* Showing validation errors.
* Viewing import history when supported.

Do not use FullCalendar unless the requirements explicitly need drag-and-drop or calendar event scheduling.

A structured table is preferred for a fixed school timetable.

---

## Grades

The grades page should support:

* Selecting class.
* Selecting subject.
* Selecting semester.
* Searching students.
* Viewing score columns.
* Editing scores when permitted.
* Importing grade files.
* Exporting data when supported.
* Showing score classification.
* Pagination.

Score values must be validated before submission.

Do not silently round or alter scores.

Display backend validation errors clearly.

---

## File Import

The frontend only uploads files.

The backend is responsible for:

* Parsing Excel.
* Validating rows.
* Persisting data.
* Generating import results.

Use `multipart/form-data`.

Example:

```ts
const formData = new FormData();
formData.append("file", file);
```

Supported UI behavior:

* File picker.
* Drag and drop.
* File type validation.
* File size validation.
* Selected file preview.
* Upload progress when available.
* Success summary.
* Row-level error summary.
* Downloadable error report when supported.

Do not parse Excel in the browser unless explicitly requested.

Accepted file types should be limited to the formats supported by the backend.

## Notifications

Use the existing toast component, preferably Sonner.

Use toast notifications for:

* Successful create or update.
* Successful import.
* Failed mutation.
* Network failure.
* Permission errors.

Do not use toast notifications as the only place for important form validation.

---

## Icons

Use Lucide React.

Do not mix multiple icon libraries.

Icons must have accessible labels when their purpose is not clear from nearby text.

Icon-only buttons must include:

```tsx
aria-label="..."
```

---

## Accessibility

Use semantic HTML.

Use labels for all form controls.

Support keyboard navigation.

Ensure visible focus states.

Use sufficient color contrast.

Do not rely only on color to communicate status.

Tables should have proper headers.

Dialogs must have accessible titles and descriptions.

Images must include appropriate `alt` text.

---

## Responsive Design

Support:

* Desktop.
* Tablet.
* Mobile.

The sidebar should collapse into a mobile drawer.

Tables may use horizontal scrolling on small screens.

Forms should stack vertically on mobile.

Do not hide essential actions on small screens.

---

## Performance

Avoid unnecessary Client Components.

Avoid unnecessary rerenders.

Memoize expensive derived data when needed.

Do not use `useMemo` or `useCallback` without a measurable reason.

Lazy-load heavy charts and large dialogs where useful.

Use pagination for large datasets.

Use optimized images through `next/image`.

Avoid large client-side dependencies when a lightweight solution exists.

---

## Naming Conventions

Components:

```text
PascalCase
```

Examples:

```text
GradeTable
ImportGradeDialog
DashboardStatCard
```

Hooks:

```text
useCamelCase
```

Examples:

```text
useGrades
useImportTimetable
```

Functions and variables:

```text
camelCase
```

Constants:

```text
UPPER_SNAKE_CASE
```

Files should use either:

```text
kebab-case
```

or the existing project convention.

Do not mix naming conventions within the same directory.

Avoid vague names such as:

```text
data
item
helper
util
handleThing
```

Prefer descriptive names such as:

```text
gradeRows
selectedSemester
formatStudentName
handleImportSubmit
```

---

## Code Quality

Prefer:

* Early returns.
* Small functions.
* Clear naming.
* Explicit types.
* Reusable components.
* Feature-based organization.
* Predictable data flow.

Avoid:

* Deeply nested conditions.
* Large page components.
* Duplicate API calls.
* Magic numbers.
* Unnecessary comments.
* Placeholder implementations.
* Dead code.
* Commented-out code.
* Unused imports.
* Unused dependencies.

Comments should explain why, not restate what the code already shows.

## Dependency Rules

Before adding a dependency:

* Check whether the project already has a solution.
* Check whether browser or Next.js APIs are sufficient.
* Consider bundle size.
* Avoid installing overlapping libraries.

Do not install:

* Another UI framework.
* Another icon library.
* Redux without a clear requirement.
* FullCalendar for a simple timetable.
* Excel parsing libraries when the backend handles parsing.

## When Generating Code

Always:

* Inspect existing files first.
* Follow the current architecture.
* Reuse existing components.
* Keep types explicit.
* Handle loading and error states.
* Make the UI responsive.
* Follow role permissions.
* Use the orange MyFSchool design system.
* Produce complete implementations.
* Keep changes focused on the requested feature.

Do not:

* Generate placeholder data unless requested.
* Add unnecessary dependencies.
* Rewrite unrelated modules.
* Create duplicate components.
* Put API calls directly inside large UI components.
* Store JWT tokens in browser storage.
* Add TODO comments instead of completing the implementation.

When uncertain, prefer the simplest solution consistent with the existing codebase.
