import rawCsvData from "./source-data.json"

export type SourceCsvRow = {
  sourceRow: number
  values: string[]
}

export type SourceCsvDataset = {
  sourceFile: string
  headers: string[]
  rows: SourceCsvRow[]
  emptyTemplateRows: number
}

export const sourceCsvData = rawCsvData as Record<string, SourceCsvDataset>
