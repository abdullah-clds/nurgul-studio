import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Loader2, Table as TableIcon } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadBlob,
  downloadText,
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  readFileAsText,
  stripExtension,
} from '../../../utils/fileHelpers';
import { htmlElementToPdfBytes } from '../../../utils/pdfEngine';

export const ExcelConverterTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [rows, setRows] = useState<string[][]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const loadSheetData = (wb: XLSX.WorkBook, name: string) => {
    const sheet = wb.Sheets[name];
    const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, defval: '' });
    setActiveSheet(name);
    setRows(data.map((r) => r.map((cell) => String(cell ?? ''))));
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      let wb: XLSX.WorkBook;
      if (f.name.toLowerCase().endsWith('.json')) {
        const txt = await readFileAsText(f);
        const parsed = JSON.parse(txt);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const ws = XLSX.utils.json_to_sheet(arr);
        wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Veri');
      } else {
        const buf = await readFileAsArrayBuffer(f);
        wb = XLSX.read(buf, { type: 'array' });
      }
      setFile(f);
      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      loadSheetData(wb, wb.SheetNames[0]);
    } catch {
      setError('Dosya okunamadı. Desteklenen formatlar: XLSX, XLS, CSV, TSV, JSON.');
    }
  };

  const base = file ? stripExtension(file.name) : 'tablo';

  const exportXlsx = () => {
    if (!workbook) return;
    const out = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    downloadBlob(
      new Blob([out], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      `${base}.xlsx`
    );
  };

  const exportCsv = () => {
    if (!workbook) return;
    const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[activeSheet]);
    downloadText('\uFEFF' + csv, `${base}-${activeSheet}.csv`, 'text/csv;charset=utf-8');
  };

  const exportJson = () => {
    if (!workbook) return;
    const json = XLSX.utils.sheet_to_json(workbook.Sheets[activeSheet]);
    downloadText(JSON.stringify(json, null, 2), `${base}-${activeSheet}.json`, 'application/json');
  };

  const exportMarkdown = () => {
    if (rows.length === 0) return;
    const header = rows[0];
    const sep = header.map(() => '---');
    const mdLines = [
      `| ${header.join(' | ')} |`,
      `| ${sep.join(' | ')} |`,
      ...rows.slice(1).map((r) => `| ${header.map((_, i) => (r[i] || '').replace(/\|/g, '\\|')).join(' | ')} |`),
    ];
    downloadText(mdLines.join('\n'), `${base}-${activeSheet}.md`, 'text/markdown;charset=utf-8');
  };

  const exportPdf = async () => {
    if (!tableRef.current) return;
    setBusy(true);
    try {
      const pdfBytes = await htmlElementToPdfBytes(tableRef.current, {
        marginMm: 10,
        landscape: (rows[0]?.length || 0) > 6,
      });
      downloadUint8Array(pdfBytes, `${base}-${activeSheet}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".xlsx,.xls,.csv,.tsv,.json,.ods"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Excel (.xlsx/.xls), CSV veya JSON dosyanızı bırakın'}
        subtitle="Excel ↔ CSV ↔ JSON ↔ Markdown Tablo ↔ PDF anında dönüşüm"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {workbook && (
        <div className="space-y-4">
          {/* Sheet selector + export buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {sheetNames.map((name) => (
                <button
                  key={name}
                  onClick={() => loadSheetData(workbook, name)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeSheet === name
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={exportXlsx} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                <Download className="h-3.5 w-3.5" /> XLSX
              </button>
              <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-slate-700">
                <Download className="h-3.5 w-3.5" /> CSV (UTF-8)
              </button>
              <button onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <Download className="h-3.5 w-3.5" /> JSON
              </button>
              <button onClick={exportMarkdown} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <TableIcon className="h-3.5 w-3.5" /> Markdown
              </button>
              <button
                onClick={exportPdf}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                PDF Tablo
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Toplam {rows.length} satır (önizlemede ilk 100 satır gösterilir, dışa aktarımda tümü yer alır).
          </p>

          <div className="max-h-[460px] overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800">
            <div ref={tableRef} className="bg-white p-4 text-slate-900">
              <table className="w-full border-collapse text-xs">
                <tbody>
                  {rows.slice(0, 100).map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx === 0 ? 'bg-slate-100 font-bold' : 'even:bg-slate-50/60'}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border border-slate-200 px-2.5 py-1.5 whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
