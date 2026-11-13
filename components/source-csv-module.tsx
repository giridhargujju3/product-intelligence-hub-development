"use client"

import { useMemo, useState } from "react"
import { ArrowDownToLine, ChevronLeft, ChevronRight, Search } from "lucide-react"
import type { SourceCsvDataset } from "@/lib/source-data"
import styles from "./source-csv-module.module.css"

type SourceCsvModuleProps = {
  title: string
  dataset: SourceCsvDataset
}

type SourceCsvModeToggleProps = {
  value: "source" | "workspace"
  onChange: (value: "source" | "workspace") => void
}

export function SourceCsvModeToggle({ value, onChange }: SourceCsvModeToggleProps) {
  return <div className={styles.modeTabs} role="tablist" aria-label="Hardware inventory view">
    <button role="tab" aria-selected={value === "source"} className={value === "source" ? styles.modeTabActive : styles.modeTab} onClick={() => onChange("source")}>Original CSV columns</button>
    <button role="tab" aria-selected={value === "workspace"} className={value === "workspace" ? styles.modeTabActive : styles.modeTab} onClick={() => onChange("workspace")}>Asset workspace</button>
  </div>
}

const PAGE_SIZE = 25

export function SourceCsvModule({ title, dataset }: SourceCsvModuleProps) {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(0)
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredRows = useMemo(() => {
    if (!normalizedQuery) return dataset.rows
    return dataset.rows.filter((row) => row.values.some((value) => value.toLocaleLowerCase().includes(normalizedQuery)))
  }, [dataset.rows, normalizedQuery])
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const visibleRows = filteredRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const downloadCsv = () => {
    const escapeCell = (value: string) => `"${value.replaceAll('"', '""')}"`
    const csv = [dataset.headers, ...dataset.rows.map((row) => row.values)]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n")
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = dataset.sourceFile
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className={`content-card ${styles.card}`} aria-label={`${title} source CSV`}>
      <div className={styles.heading}>
        <div>
          <span className={styles.kicker}>SOURCE CSV · {dataset.sourceFile}</span>
          <h2>{title} — all original columns</h2>
          <p>Values and column order are preserved from the attached CSV. Scroll horizontally to inspect every field.</p>
        </div>
        <button className="button secondary" onClick={downloadCsv}>
          <ArrowDownToLine size={15} /> Download CSV
        </button>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Search size={15} aria-hidden="true" />
          <span className="sr-only">Search all columns</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(0)
            }}
            placeholder="Search every column..."
          />
        </label>
        <div className={styles.counts}>
          <strong>{filteredRows.length}</strong> of {dataset.rows.length} records
          <span className={styles.dot} aria-hidden="true">·</span>
          <strong>{dataset.headers.length}</strong> columns
        </div>
      </div>

      <div className={styles.tableScroller} role="region" aria-label={`${title} CSV table; scroll horizontally to see all columns`} tabIndex={0}>
        <table className={styles.table}>
          <caption className="sr-only">{title} — {dataset.headers.length} original CSV columns and {dataset.rows.length} records</caption>
          <thead>
            <tr>
              {dataset.headers.map((header, index) => {
                const label = header.trim() || `Blank header — column ${index + 1}`
                return <th scope="col" key={`${index}-${header}`} title={header || "The source CSV header is blank"}>
                  {label}
                  {!header.trim() && <span className={styles.blankHeader}>blank in source</span>}
                </th>
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length ? visibleRows.map((row) => (
              <tr key={row.sourceRow}>
                {dataset.headers.map((_, index) => <td key={`${row.sourceRow}-${index}`} title={row.values[index] || undefined}>
                  {row.values[index] || <span className={styles.emptyValue} aria-label="Empty in source">—</span>}
                </td>)}
              </tr>
            )) : <tr><td className={styles.emptyCell} colSpan={Math.max(1, dataset.headers.length)}>
              {dataset.rows.length ? "No source rows match this search." : "No populated data rows in this CSV. The original columns are shown above."}
            </td></tr>}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <span>{dataset.emptyTemplateRows ? `${dataset.emptyTemplateRows} blank template rows omitted from the record count.` : `Source row numbers: ${dataset.rows.length ? `${dataset.rows[0].sourceRow}–${dataset.rows[dataset.rows.length - 1].sourceRow}` : "header only"}.`}</span>
        <div className={styles.pagination} aria-label="Table pages">
          <button aria-label="Previous page" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0}>
            <ChevronLeft size={15} />
          </button>
          <span>Page {page + 1} of {pageCount}</span>
          <button aria-label="Next page" onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))} disabled={page >= pageCount - 1}>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </section>
  )
}
