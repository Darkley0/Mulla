import React, {useState} from 'react';
import {
  Calculator,
  Download,
  Minus,
  Plus,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import {AppLanguage, TableBlock} from '../types';
import {columnIndexToLabel, evaluateCellDisplay, tableToCsv} from '../utils/formula';

interface SpreadsheetBlockEditorProps {
  block: TableBlock;
  language: AppLanguage;
  canDelete: boolean;
  onChange: (updated: TableBlock) => void;
  onDelete: () => void;
}

export const SpreadsheetBlockEditor: React.FC<SpreadsheetBlockEditorProps> = ({
  block,
  language,
  canDelete,
  onChange,
  onDelete,
}) => {
  const [selectedCell, setSelectedCell] = useState<{row: number; col: number}>({
    row: 0,
    col: 0,
  });

  const rows = block.rows;
  const colCount = rows[0]?.length ?? 1;
  const activeRawValue = rows[selectedCell.row]?.[selectedCell.col] ?? '';
  const selectedCoord = `${columnIndexToLabel(selectedCell.col)}${selectedCell.row + 1}`;

  const updateCell = (rIdx: number, cIdx: number, value: string) => {
    const nextRows = rows.map((r, ri) =>
      ri === rIdx ? r.map((cell, ci) => (ci === cIdx ? value : cell)) : r
    );
    onChange({...block, rows: nextRows});
  };

  const addRow = () => {
    const newRow = Array.from({length: colCount}, () => '');
    onChange({...block, rows: [...rows, newRow]});
  };

  const removeLastRow = () => {
    if (rows.length <= 2) return;
    const nextRows = rows.slice(0, -1);
    onChange({...block, rows: nextRows});
    if (selectedCell.row >= nextRows.length) {
      setSelectedCell({row: nextRows.length - 1, col: selectedCell.col});
    }
  };

  const addCol = () => {
    if (colCount >= 12) return;
    const nextRows = rows.map((r, idx) => [...r, idx === 0 && block.hasHeader ? `Col ${colCount + 1}` : '']);
    onChange({...block, rows: nextRows});
  };

  const removeLastCol = () => {
    if (colCount <= 2) return;
    const nextRows = rows.map((r) => r.slice(0, -1));
    onChange({...block, rows: nextRows});
    if (selectedCell.col >= colCount - 1) {
      setSelectedCell({row: selectedCell.row, col: colCount - 2});
    }
  };

  const insertAutoSum = () => {
    const {row, col} = selectedCell;
    if (row === 0) return;
    const startRow = block.hasHeader ? 2 : 1;
    const endRow = row;
    if (endRow < startRow) return;
    const colLetter = columnIndexToLabel(col);
    updateCell(row, col, `=SUM(${colLetter}${startRow}:${colLetter}${endRow})`);
  };

  const handleExportCsv = () => {
    const csv = tableToCsv(rows);
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(block.title || 'sheet').toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-emerald-900/60 bg-white dark:bg-[#111e1b] overflow-hidden shadow-xs">
      {/* Header Row: Title & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-100 dark:border-emerald-950 bg-slate-50/80 dark:bg-[#0d1815]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <TableIcon className="w-4 h-4 text-emerald-700 dark:text-amber-400 shrink-0" />
          <input
            type="text"
            value={block.title}
            onChange={(e) => onChange({...block, title: e.target.value})}
            placeholder={language === 'ar' ? 'عنوان الجدول...' : 'Table title...'}
            className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={addRow}
            className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'صف' : 'Row'}</span>
          </button>
          <button
            type="button"
            onClick={removeLastRow}
            disabled={rows.length <= 2}
            title="Remove last row"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 disabled:opacity-35"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-200 dark:bg-emerald-900 mx-0.5" />

          <button
            type="button"
            onClick={addCol}
            className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'عمود' : 'Col'}</span>
          </button>
          <button
            type="button"
            onClick={removeLastCol}
            disabled={colCount <= 2}
            title="Remove last column"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 disabled:opacity-35"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-200 dark:bg-emerald-900 mx-0.5" />

          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-semibold text-emerald-800 dark:text-amber-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete table"
              className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile-friendly Formula Bar (fx) */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 dark:border-emerald-950 bg-white dark:bg-[#111e1b]">
        <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-emerald-950 text-[11px] font-mono-tabular font-semibold text-slate-700 dark:text-emerald-200 shrink-0">
          {selectedCoord}
        </span>
        <span className="text-xs font-mono-tabular italic text-slate-400 shrink-0">fx</span>
        <input
          type="text"
          value={activeRawValue}
          onChange={(e) => updateCell(selectedCell.row, selectedCell.col, e.target.value)}
          placeholder="Value or =SUM(B2:B4)"
          className="flex-1 min-w-0 bg-slate-50 dark:bg-[#0d1815] border border-slate-200 dark:border-emerald-900/60 rounded-lg px-2.5 py-1.5 text-xs font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-700"
        />
        <button
          type="button"
          onClick={insertAutoSum}
          title="Auto-insert SUM of column above"
          className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg bg-emerald-800/10 dark:bg-emerald-500/15 text-emerald-900 dark:text-amber-300 text-xs font-semibold hover:bg-emerald-800/20 whitespace-nowrap shrink-0"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>Σ Sum</span>
        </button>
      </div>

      {/* Spreadsheet Grid */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#0d1815] text-slate-500 dark:text-slate-400">
              <th className="w-9 min-w-[36px] py-1.5 px-2 border-b border-r border-slate-200 dark:border-emerald-950 font-mono-tabular font-medium text-center">
                #
              </th>
              {Array.from({length: colCount}, (_, cIdx) => (
                <th
                  key={cIdx}
                  className="min-w-[100px] py-1.5 px-2 border-b border-r border-slate-200 dark:border-emerald-950 font-mono-tabular font-medium text-center last:border-r-0"
                >
                  {columnIndexToLabel(cIdx)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => {
              const isHeader = block.hasHeader && rIdx === 0;
              return (
                <tr
                  key={rIdx}
                  className={
                    isHeader
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/40 font-semibold'
                      : 'hover:bg-slate-50/60 dark:hover:bg-emerald-950/20'
                  }
                >
                  <td className="py-2 px-2 border-b border-r border-slate-200 dark:border-emerald-950 text-center font-mono-tabular text-[11px] text-slate-400 bg-slate-50/60 dark:bg-[#0d1815]">
                    {rIdx + 1}
                  </td>
                  {row.map((rawCell, cIdx) => {
                    const isSelected =
                      selectedCell.row === rIdx && selectedCell.col === cIdx;
                    const displayVal = isSelected
                      ? rawCell
                      : evaluateCellDisplay(rawCell, rows, new Set(), `${rIdx}:${cIdx}`);
                    const isFormula = rawCell.trim().startsWith('=');
                    const isNumeric =
                      !isHeader &&
                      displayVal !== '' &&
                      !Number.isNaN(Number(displayVal.replace(/,/g, '')));

                    return (
                      <td
                        key={cIdx}
                        onClick={() => setSelectedCell({row: rIdx, col: cIdx})}
                        className={`p-0 border-b border-r border-slate-200 dark:border-emerald-950 last:border-r-0 ${
                          isSelected
                            ? 'ring-2 ring-inset ring-emerald-700 dark:ring-amber-400 bg-emerald-50/30 dark:bg-emerald-900/20'
                            : ''
                        }`}
                      >
                        <input
                          type="text"
                          value={displayVal}
                          onFocus={() => setSelectedCell({row: rIdx, col: cIdx})}
                          onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                          className={`w-full min-h-[40px] px-2.5 py-2 bg-transparent focus:outline-none text-slate-900 dark:text-slate-100 ${
                            isNumeric ? 'font-mono-tabular text-right' : ''
                          } ${isFormula && !isSelected ? 'text-emerald-800 dark:text-amber-300 font-semibold' : ''}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Subtle formula syntax tip */}
      <div className="px-3 py-1.5 bg-slate-50/60 dark:bg-[#0d1815] text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
        <span>
          {language === 'ar'
            ? 'المعادلات المدعومة: =SUM(B2:B4) ، =AVG(...) ، =COUNT(...) ، =B2*C2'
            : 'Formulas: =SUM(B2:B4) · =AVG(B2:B4) · =COUNT(A2:A5) · =B2*C2'}
        </span>
      </div>
    </div>
  );
};
