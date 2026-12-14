## Run 1 — Moving AppShell to the root layout
- Added a client shell wrapper in the ERP app and mounted it from the root layout for all routes, including `/super-admin`.
- Removed duplicate shell wrappers from the dashboard, invoices, and super-admin pages; route content remains within the same Workspace spacing.
- ERP app typecheck and lint passed. Production build was not run.

## Run 2 — Dynamic Home menu page title
- Added configurable page titles to navigation items, with `Home` for `/` and `Sales Invoices` for `/sales/invoices`.
- Home menu title now follows the current path; unconfigured paths use readable title-cased path segments.
- App and UI package typechecks and the app lint passed.

## Run 3 — Icon-only Watchlist menu button
- Replaced the Watchlist button's visible label and Live badge with the existing ListChecks icon.
- Kept an accessible Watchlist label and aligned its compact button sizing with other top-bar icon actions.
- Shared UI package typecheck passed.

## Run 4 — Hiding the Quick Create dropdown arrow
- Temporarily hid the Quick Create arrow while leaving its icon JSX commented on the `rightIcon` prop.

## Run 5 — Preserving Quick Create trigger icons
- Fixed QuickCreateMenu replacing the caller-provided `rightIcon` with its own dropdown arrow.
- The menu now preserves the trigger icon and adds only its open-state keyboard hint.
- UI and ERP app typechecks passed.

## Run 6 — Centering top-bar search
- Centered the global search on wide layouts and positioned Quick Create, pinned shortcuts, and Watchlist directly to its right.
- Preserved the existing in-flow search layout below the wide-screen breakpoint.
- Shared UI package typecheck passed.

## Run 7 — Hiding Quick Create hover hint
- Removed the trigger's hover-state keyboard hint without changing keyboard activation or action shortcut labels.
- Shared UI package typecheck passed.

## Run 8 — Increasing ERP UI sizing
- Increased shared typography, icons, controls, cards, and table spacing to a moderate desktop scale; retained compact mobile sizing.
- Enlarged compact badges and keyboard hints, and adjusted top-bar/search sizing to prevent clipping at tablet widths.
- UI and ERP typechecks and ERP lint passed. Browser checks at 768px, 1024px, and 1440px showed no horizontal overflow; search is centered at 1440px.

## Run 9 — Restoring visible unknown-route feedback
- Added a shell-compatible not-found page with explicit text and background colors, plus a dashboard link.
- Fixed the invisible default 404 caused by dark-mode foreground colors on the light ERP workspace.
- ERP app typecheck and lint passed; browser confirmed HTTP 404 and the visible error page.

## Run 10 — Using the ERP logo asset
- Replaced the TopBar placeholder icon with the ERP app's `public/onlylogo.png` asset.
- Browser confirmed the logo loads at 32×32 and the dashboard route remains available.
- Typecheck and lint were not run in this pass.

## Run 11 — Building reusable list layout engines
- Added generic filter and table engine components and composed them in the shared `ListLayout`.
- Added client-side search and configurable exact-match filters for reusable list pages.
- Existing invoice register and sales-invoice page were not changed; UI package typecheck passed.

## Run 12 — Connecting the experiment list page
- Replaced the experiment page's lowercase placeholder with the shared `ListLayout`.
- Added invoice columns, searchable fields, and customer/status filters using the existing mock data.
- The production invoice register and sales-invoice route remain unchanged.
## Run 23 — Clarifying Sales Orders list data ownership
- Added route-level record and loading state for the Sales Orders example; the route now supplies the displayed filtered rows to ListLayout.
- Added a controlled quick-filter value API to ListLayout so route pages can own filter state while the shared layout renders the controls.
- Verification was not run.

## Run 24 — Modularizing the shared table engine
- Centralized reusable table contracts in packages/ui/src/components/table-engine/types.ts and added a table-engine barrel export while preserving the existing DataTable import path.
- Extracted native table header, body, and row rendering into focused components; moved custom scrollbar rendering into its own component while retaining pointer and keyboard behavior in the table coordinator.
- Preserved existing columns, cell renderers, selection, sorting, pagination, sticky columns, row/bulk actions, loading/error/empty states, and horizontal scrolling.
- UI and ERP TypeScript checks passed; ERP production build passed. Targeted ESLint was attempted but reports an existing
eact-hooks/set-state-in-effect issue in TableEngine.tsx plus a non-null assertion warning. No test script was found in the package manifests; pnpm is unavailable in the shell.


## Run 25 — Stabilizing the DataTable scrollbar
- Reviewed the refactored DataTable parts and verified its existing consumers in the invoice register and overdue invoice table.
- Moved scrollbar measurement, synchronization, resize observation, pointer dragging/capture, and keyboard navigation into useTableScrollbar; isolated its state updates inside TableScrollbar so scroll movement does not rerender the table body.
- Guarded zero-width/zero-scroll geometry, clamped thumb and scroll positions, added pointer-capture cleanup on release/cancel, and retained listener/observer cleanup.
- UI and ERP TypeScript checks passed, targeted ESLint passed with one existing no-unused-expressions warning in TableEngine.tsx, and the ERP production build passed.


## Run 26 — Supporting standard, drill-down, and hierarchical list views
- Added a backward-compatible listType option with standard as the default and a discriminated public prop type that requires
renderExpandedContent for drill-down and getChildren for hierarchical views.
- Kept standard lists on the existing TableEngine; drill-down lists use its native DataTable rows with independent expand/collapse controls and caller-rendered detail content.
- Added a generic hierarchical renderer with recursive children, cycle/duplicate identity protection, indentation, expand/collapse controls, and ancestor-preserving shared filtering. The first column remains visible and sorting is disabled in tree mode to keep parent-child order intact.
- Shared search, filters, saved views, summaries, actions, loading/error/empty states, column controls, and pagination remain in ListLayout/TableEngine. Existing wrapper pages continue using the default standard view.
- UI and ERP TypeScript checks passed, targeted ESLint passed (Next emitted its pages-directory config warning), and the ERP production build passed.


## Run 27 — Adding the Item Master register
- Added /master/items as a standard ListLayout page with typed demo records covering the supplied item fields, including Goods/Service, None/Batch/Serial tracking, FIFO/WA valuation, status, tax, pricing, and item flags.
- Added sortable columns, searchable item identifiers and descriptions, quick filters, advanced filters, saved views, and summary counts. Category, UOM, and tax-group IDs are marked as demo values.
- Added an Item Master navigation entry under Master Data.
- ERP TypeScript check, targeted ESLint, and production build passed; the build includes /master/items.


## Run 28 — Aligning Item Master list controls
- Added typed inline quick-filter rendering to ListLayout while retaining the shared Filters popover for remaining quick filters and advanced conditions.
- Configured Item Type, Category, and Status as inline dropdowns on /master/items; Tracking Mode and Valuation remain available in Filters.
- Set Item Code as the sticky identifier column.
- ERP and UI TypeScript checks passed, targeted lint passed (with the existing Next root-pages configuration notice), and the ERP production build passed.


## Run 29 — Adding Item Master page actions
- Added Export (Print/PDF), Refresh, More, and New Item actions to the Item Master standard list, matching the Sales Orders action row.
- Added controlled column visibility under More; item code and item name remain fixed visible columns, with item code pinned in the table.
- Module settings, import, reports, and item creation remain clearly identified demo placeholders because those routes/flows are not present.
- ERP TypeScript check, targeted ESLint, and production build passed.

## Run 30 — Adding the hierarchical Facilities register
- Added /master/facility using ListLayout with listType=hierarchical; built a nested facility tree from parent_facility_id relationships.
- Added demo records spanning office, distribution center, warehouse, store, and nested cold storage levels, with all supplied schema fields represented in the table.
- Added Facility Type, City, and Status inline filters, shared search/advanced filters/views, summary metrics, sticky Facility column, page actions, and a Master Data navigation link.
- ERP TypeScript check, targeted ESLint, and production build passed; build output includes /master/facility.

## Run 31 — Filtering hierarchy rows independently
- Fixed filtered facility views so only rows matching the active search/filter are rendered; unmatched ancestors are no longer added to results.
- Matching descendants are promoted within the filtered hierarchy, preserving nesting among matching rows while removing nonmatching parent context.
- UI and ERP TypeScript checks, targeted ESLint, and production build passed.
