"use client"

import { ArrowRight, FileSpreadsheet } from "lucide-react"
import type { SourceCsvDataset } from "@/lib/source-data"
import styles from "./source-data-center.module.css"

type SourceDataCenterProps = {
  datasets: Record<string, SourceCsvDataset>
  onOpen: (module: string) => void
}

export function SourceDataCenter({ datasets, onOpen }: SourceDataCenterProps) {
  return <section aria-label="Attached CSV files">
    <div className={styles.grid}>
      {Object.entries(datasets).map(([module, dataset]) => <article className={styles.card} key={module}>
        <div className={styles.top}><h3>{module}</h3><span>{dataset.headers.length} columns</span></div>
        <span className={styles.file}>{dataset.sourceFile}</span>
        <div className={styles.metrics}>
          <div><strong>{dataset.rows.length}</strong><small>populated rows</small></div>
          <div><strong>{dataset.headers.length}</strong><small>original columns</small></div>
        </div>
        <button className={styles.action} onClick={() => onOpen(module)}>
          <FileSpreadsheet size={13} /> View every column <ArrowRight size={13} />
        </button>
        {dataset.emptyTemplateRows > 0 && <p className={styles.emptyRows}>{dataset.emptyTemplateRows} blank template rows are omitted.</p>}
      </article>)}
    </div>
    <p className={styles.note}>Attached data is shown using its original column order and values. Blank source headers are preserved and labeled in the table; horizontal scrolling exposes the remaining columns. Blank template rows are not counted as records.</p>
  </section>
}
