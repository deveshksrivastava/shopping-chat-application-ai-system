# Round 7 (current): breadcrumb must always name the selected column/row

Bug: in transposed view, clicking a body cell (Description / Type / Source
Name) rewrites the breadcrumb to that cell's own text instead of keeping the
column header ("Customer ID888").

Root cause: the breadcrumb reads one state var, `selectedActiveColName`, but
the two click handlers write different values into it — the header handler
(`:511`) writes the column header, the body-cell handler (`:551`) writes the
clicked cell's text. The name is tracked in a state var parallel to
`activeColIndex` instead of being derived from it, so the two can disagree.

Same root cause produced a latent crash on the normal-view side:
`selectedActiveRowName` / `setSelectedActiveRowName` (`:128`, `:221`, `:323`)
are never declared — `ReferenceError` on row click in normal view, and
`tsc -p tsconfig.app.json` fails.

Confirmed decision: breadcrumb always shows the column header, for both the
header cell and any body cell in that column.

## Todos

- [x] Derive `selectedColName` from `activeColIndex` (read
      `transposedData[0].values[activeColIndex]`) instead of storing it.
- [x] Derive `selectedRowName` from `activeRowKey` (read
      `datasetSchema[activeRowKey][rowLabelKey]`) instead of storing it.
- [x] Delete the `selectedActiveColName` state and all four setter calls
      (`:511`, `:551`, `:221`, `:323`), including the undeclared
      `setSelectedActiveRowName` ones.
- [x] Point the breadcrumb (`:128`) at the two derived values.
- [x] Verify: `npx tsc -p tsconfig.app.json --noEmit` clean for
      SchemaDesing.tsx, and check both views in the browser.

## Round 7 review

All changes in `frontend/src/pages/SchemaDesing.tsx` (net -6 lines):

1. Deleted the `selectedActiveColName` state. Both breadcrumb labels are now
   derived next to `rowLabelKey`: `selectedColName` reads the header row
   (`transposedData[0].values[activeColIndex]`), `selectedRowName` reads
   `datasetSchema[Number(activeRowKey)][rowLabelKey]`.
2. Removed all four setter calls. The click handlers now do one thing —
   set the selection index — so no handler can write a divergent label.
3. Breadcrumb reads the two derived values.

Selection/outline behaviour is unchanged, including click-to-deselect: a
click on any cell of the already-selected column still clears it.

Also fixed as a direct consequence (not a separate change): the undeclared
`selectedActiveRowName` / `setSelectedActiveRowName` were the last
references removed, so normal view no longer throws `ReferenceError` on row
click and `tsconfig.app.json` no longer reports TS2552 for this file.

Verified: `npx tsc -p tsconfig.app.json --noEmit` — all three `Cannot find
name` errors gone. Browser (localhost:5173/categories-demo): clicked the
"Source Name" cell under Account Balance → breadcrumb "Account Balance";
clicked the "Description" cell under Email Address → breadcrumb "Email
Address"; normal view row click → breadcrumb "Meter Reading", no console
error.

Left alone (pre-existing, out of scope): unused `TABLE_ROW_WIDTH` and
`titleVal`, string `width`/`height` props on `FileIconHorizontalSchema`,
the `console.log("key", key)` debug line, and React duplicate-key warnings
in the transposed label column.

---

# Fix normal-view column widths in SchemaDesing.tsx

Goal: match the reference screenshot — Description column large, Type and
Source Name columns narrow (not stretching equally across the table).

## Todos

- [x] Add a column-sizing helper in `SchemaDesing.tsx` that returns fixed
      narrow widths for `Type` (~100px) and `Source Name` (~170px), and lets
      `Description` (and any other column) keep `flex-1`.
- [x] Apply the sizing to the sticky header cells in the normal view.
- [x] Apply the same sizing to the data row cells in the normal view.
- [x] Verify the frontend builds (`tsc --noEmit` passes with no errors).

## Round 2 todos (match reference layout)

- [x] Give Description a fixed width (~460px) so the table ends after Source
      Name, leaving empty space on the page.
- [x] Make header and data rows `w-fit` with a closing right border so no
      lines extend past the table edge.
- [x] Replace the old "Detail" strip with two sidebar columns: contextual
      actions (More Details / Linked Assets / AI Assistant / Report Issues)
      and navigation (OPEN, Data, Schema, Metadata, API, Lineage, Graphs,
      Share, Download, Discuss, Report, Help).
- [x] Keep "More Details" wired to the existing detail-panel toggle.
- [x] Verify with `tsc --noEmit` (clean).

## Round 6 todo (percentage column widths: 66% table, 70/15/15 split)

- [x] Replace fixed pixel widths with percentages: rows (and the header's
      cell group) are sized to `calc(160px + (100% - 160px) * 0.66)`; inside
      that, Description/Type/Source Name take 70% / 15% / 15% of the
      non-label width. The remaining 34% of the card stays free, and the
      table now scales with the window. Type-check clean.

## Round 5 todo (align sidebar column tops)

- [x] SideRail column 1 (More Details etc.) top padding `pt-10` → `pt-2` so
      it starts at the same level as the OPEN button column. Applies to both
      views since SideRail is shared. Type-check clean.

## Round 4 todos (transpose view = same card + sidebars as normal view)

- [x] Extract the two right-side columns into a reusable `SideRail`
      component (props: detailEnabled, detailOpen, onToggleDetail) and use
      it in the normal view.
- [x] Transposed toolbar right padding `pr-24` → `pr-[240px]` to align with
      the card edge (same as normal view).
- [x] Restructure transposed body: table area + detail panel stacked in a
      column, `SideRail` to their right (replaces the old 80px "Details"
      strip; More Details now toggles the column detail panel).
- [x] Close the transposed table card: scroll container gets
      `self-start` + right/bottom borders so the card wraps the content
      height and ends at the sidebar edge (the red line).
- [x] Fix latent errors in SchemaDesing.tsx: undefined
      `setSelectedActiveColName` calls removed (would crash on column
      click), unused map params, string width/height props on
      FileIconHorizontalSchema.
- [x] Discovered `npx tsc --noEmit` at root checks nothing (`files: []`);
      real check is `npx tsc -p tsconfig.app.json --noEmit`. SchemaDesing.tsx
      is now clean; remaining errors are pre-existing in
      SchemaDesing_old.tsx, CategoriesPage_Demo.tsx, product-icon.tsx.

## Round 3 todos (close the table card, button inside it)

- [x] Align the normal-view toolbar's right edge with the table area edge
      (right padding = sidebar columns 208px + page padding 32px) so the
      Transpose View button sits inside the table boundary.
- [x] Restore the full-width header underline (remove `w-fit` from header).
- [x] Wrap header + rows in a wrapper with right and bottom borders so the
      card is closed around the empty space (the red line).
- [x] Drop the last row's own bottom border (the wrapper supplies it).
- [x] Check the transposed view's toolbar alignment — already aligned:
      toolbar pr-24 (96px) = Details sidebar (80px) + pr-4 (16px), and the
      transposed table already closes itself (last-row bottom border and
      per-row right edge border). No change needed.
- [x] Verify with `tsc --noEmit` (clean).

## Round 3 review

Normal view in `frontend/src/pages/SchemaDesing.tsx`:

1. Toolbar right padding changed from `pr-24` to `pr-[240px]`, which is
   exactly the width of the two sidebar columns (88 + 120) plus the page
   padding (32) — the Transpose View button now sits at the top-right
   corner *inside* the table card.
2. Header strip is full-width again, so its underline runs from the
   Description column across the empty space to the card's right edge
   (the "header red line").
3. New card wrapper around header + rows with `border-r border-b` — the
   right border drops from the header down to the bottom, and the bottom
   border runs under the last row across the full card width, enclosing
   the empty space after Source Name.
4. The last data row no longer draws its own bottom border (the wrapper's
   border closes it), avoiding a doubled line.

Transposed view: verified its Normal View button already sits at the
table's edge and the table already closes itself — left untouched.

## Round 2 review

All changes again confined to `frontend/src/pages/SchemaDesing.tsx`
(normal view only):

1. `getColumnWidth` now also pins Description to 460px, so the table has a
   natural width (~890px incl. the label column) and the page shows empty
   space after Source Name.
2. Header row and data rows are `w-fit`, and every cell (including the
   last) has a right border — the horizontal border lines no longer run
   past the table's right edge; the table closes cleanly after Source Name.
3. The old single "Detail" strip was replaced by two right-side columns:
   - Contextual column (88px): More Details (still toggles the detail
     panel; disabled until a row is selected), Linked Assets, AI Assistant,
     Report Issues — placeholder buttons for now.
   - Navigation column (120px): navy OPEN button, then Data, Schema
     (active, underlined), Metadata, API, Lineage, Graphs, a divider,
     Share, Download, Discuss, Report, a divider, and Help — placeholder
     buttons for now.
4. Added a small `SideIcon` helper with inline stroke icons for the
   sidebar items.

Verified with `npx tsc --noEmit` (clean).

Changed only `frontend/src/pages/SchemaDesing.tsx` (normal table view; the
transposed view was not touched):

1. Added a `getColumnWidth(key)` helper that normalizes the column key and
   returns `100px` for `Type`, `170px` for `Source Name`, and `null` for
   everything else (Description and any future columns).
2. Header cells: columns with a fixed width now render with
   `shrink-0` + inline `width/minWidth/maxWidth`; other columns keep the
   original `flex-1 min-w-0` behavior.
3. Data row cells: same treatment as the header so header and body widths
   stay aligned.

Result: Description takes the remaining table width while Type and Source
Name stay narrow and constant, matching the screenshot proportions.
Verified with `npx tsc --noEmit` (clean).
