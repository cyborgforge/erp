# AI Work Log

## Run 1 — Reusable table and filtering framework
- Added a shared filter condition model and evaluator for search, quick filters, and advanced field conditions.
- Expanded the table engine with optional sorting, row selection, column visibility, and pagination; added layout slots for headers, summaries, and saved views.
- UI and ERP TypeScript checks completed without errors. Server-side query integration, grouped checkbox/date controls, and the Sales Order example remain incomplete.
- Added active filter chips and error-state forwarding to the list layout.

## Run 2 — Sales Order list example
- Replaced the invoice content in the Sales Order experiment with clearly marked sample order records and order-specific columns.
- Configured shared search, status/warehouse quick filters, advanced fields, saved views, sorting, and pagination through `ListLayout`.
- ERP TypeScript check completed without errors.

## Run 3 — Table row and bulk actions
- Connected row checkboxes to selection state in `TableEngine` and added a last-column row action menu.
- Added a bulk action dropdown that remains disabled until rows are selected, with configurable actions and selection clearing.
- Wired sample row and bulk actions into the Sales Order experiment; ERP TypeScript check completed without errors.

## Run 4 — Listing contrast and menu behavior
- Set explicit readable text colors on list surfaces and improved control contrast, spacing, and checkbox styling.
- Added a shared action dropdown that closes after selection, outside clicks, or Escape; improved row selection and visible-row select-all behavior.
- UI and ERP TypeScript checks and changed-file whitespace checks completed without errors.

## Run 5 — Match ERP button styling
- Updated bulk and row action triggers to use the shared `Button` component and Sales Invoices sizing/variants.
- Matched pagination and column controls to the existing outline button and filter-control styling without adding dependencies.
- UI and ERP TypeScript checks and changed-file whitespace checks completed without errors.

## Run 6 — Expand Sales Order table fields
- Split order number and order date into separate columns and removed the branch field/column.
- Added sample billed state, payment amount, and outstanding balance columns.
- Enabled intrinsic table width so the existing overflow container provides horizontal scrolling; UI and ERP TypeScript checks passed.

## Run 7 — Filter popup and bottom pagination
- Moved quick and advanced filter editing into a right-aligned Radix popup with draft edits and bottom Reset/Apply actions.
- Moved the record range and pagination buttons below the table and clamp the current page when filtering reduces result count.
- UI and ERP TypeScript checks and changed-file whitespace checks completed without errors.

## Run 8 — Sales Order detail route
- Added a responsive order detail view with horizontal Overview, Items, Fulfillment, Billing & Payments, and Activity tabs plus a fixed bottom action bar.
- Shared Sales Order sample records between list and detail screens and connected each row's View order action to its detail route.
- ERP route type generation and TypeScript check completed without errors.

## Run 9 â€” Creating the item master page
- Added a searchable item and composite-item browser at `/inventory/items` with grouped records and selectable detail views.
- Added Overview, Pricing, Inventory, Tax & Compliance, Components, and Activity tabs with pharmacy-focused sample records.
- ERP typecheck and targeted lint passed; browser checks confirmed search, conditional composite tabs, and inventory/components views.
- Verified the two-pane layout at desktop widths and no horizontal overflow at desktop, tablet, and mobile widths.

## Run 10 â€” Splitting item register and details routes
- Changed `/inventory/items` to a searchable table register with links to `/inventory/items/<itemId>`; kept the grouped sidebar on the detail view.
- Added an ID-based item lookup placeholder for a future API fetch and a not-found response for unknown IDs.
- ERP typecheck and targeted lint passed; browser verified register navigation, record switching, and unknown-ID handling.

## Run 11 â€” Extending list layout composition
- Added optional title and summary regions plus toolbar slots for filter controls, period picker, page menu, and CTA actions while retaining the existing header and filtering behavior.
- Added a view-filter slot alongside saved views and displayed the current page number in the pagination strip.
- UI and ERP typechecks passed.

## Run 12 â€” Demonstrating list layout slots
- Expanded the Sales Orders experiment with sample summary tiles, custom billing/balance filters, an order-date picker, page menu, CTA, and fulfillment view filter.
- Added sample filtering behavior so the custom date, billing, balance, and fulfillment controls update the displayed rows.
- ERP typecheck and targeted lint passed; visual browser verification was not performed.

## Run 13 â€” Styling the table scrollbar
- Styled the table's existing horizontal scroll area with a thin rounded track and thumb, plus contained horizontal overscroll.
- UI and ERP typechecks passed.

## Run 14 â€” Keeping the table scrollbar visible
- Replaced the OS-dependent native bar with a visible, synchronized scrollbar rail for overflowing tables, supporting pointer drag, track clicks, and keyboard navigation.
- UI and ERP typechecks passed; desktop browser verification was not performed.

## Run 15 â€” Pinning table edge columns
- Made the selection checkbox column and row-action column sticky at opposite edges of the horizontally scrollable table.
- Added subtle edge separation so the pinned columns remain distinct from scrolling data columns.
- UI and ERP typechecks passed.

## Run 16 â€” Preserving filter engine v1
- Added `FilterEngineV1` alongside the active filter component as an exact fallback copy with a distinct component export.
- Confirmed the implementation matches the current filter engine after normalizing the component name; UI and ERP typechecks passed.

## Run 17 â€” Refining the Sales Orders list
- Moved the title and page-level actions above the list, with the bordered white card framing the table area only.
- Replaced the advanced filter popover on the Sales Orders page with inline Status, Warehouse, and Billing dropdowns.
- Pinned the Order Number column beside the checkbox; UI/ERP typechecks and targeted lint passed.

## Run 18 â€” Removing table toolbar buttons
- Hid the Bulk actions control when no bulk actions are configured and added a `showColumnToggle` option.
- Disabled both controls on the Sales Orders page; UI/ERP typechecks and targeted lint passed.

## Run 19 â€” Adding Sales Orders page actions
- Added a More menu with module settings, column settings, import, and reports options, plus New order, Export (Print/PDF), and Refresh actions in the title row.
- Wired Column settings to the table's controlled visible-column state; UI/ERP typechecks and targeted lint passed.

## Run 20 â€” Separating the primary page CTA
- Added a distinct `primaryCTA` slot after `pageActions` in the title row and moved New order into it.
- Ordered page actions so More sits immediately before the rightmost primary CTA; UI/ERP typechecks and targeted lint passed.

## Run 21 â€” Aligning dropdown chevrons
- Replaced text chevrons with consistent 12px SVG arrows in the shared action dropdowns and the custom More trigger.
- Matched trigger height, padding, and icon gap; UI/ERP typechecks and targeted lint passed.

## Run 22 â€” Adding selected-row actions
- Replaced the bulk-action dropdown with a selection-only action strip, caller-provided buttons, and a Clear selection control.
- Added sample Export selected and Print selected actions to the Sales Orders page.
- UI and ERP typechecks and targeted Sales Orders lint passed.
