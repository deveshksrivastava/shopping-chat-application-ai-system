import React, { useEffect, useState } from "react";

type DatasetSchemaModalProps = {
  isOpen: 'data' | 'schema' | null;
  onClose: () => void;
  selectedItem?: { name?: string; title?: string } | null;
};

interface TransposedRow {
  field: string;
  values: Array<string | number | null>;
}

export default function SchemaDesing({ isOpen, onClose, selectedItem }: DatasetSchemaModalProps) {
  const [datasetSchema, setDatasetSchema] = useState<Record<string, any>[]>([]);
  const [isTransposed, setIsTransposed] = useState(false);
  const [transposedData, setTransposedData] = useState<TransposedRow[]>([]);
  const [activeRowKey, setActiveRowKey] = useState<string | null>(null);
  const [activeColIndex, setActiveColIndex] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const label = selectedItem?.title ?? selectedItem?.name ?? '';

  const formatFieldName = (field: string) =>
    field.replace(/\b\w/g, (c) => c.toUpperCase());

  const formatCellValue = (key: string, value: string) => {
    if ((key === 'description' || key === 'type') && value !== '—')
      return value.charAt(0).toUpperCase() + value.slice(1);
    return value;
  };

  useEffect(() => {
    if (!Array.isArray(datasetSchema) || datasetSchema.length === 0) return;
    const transposed = Object.keys(datasetSchema[0]).map((key) => ({
      field: key,
      values: datasetSchema.map((row) => row?.[key] ?? '—'),
    }));
    setTransposedData(transposed);
  }, [datasetSchema]);

  useEffect(() => {
    if (isOpen) handleGetDatasetSchema();
  }, [isOpen]);

  useEffect(() => {
    setActiveRowKey(null);
    setActiveColIndex(null);
    setDetailOpen(false);
  }, [isTransposed]);

  const handleGetDatasetSchema = async () => {
    try {

      console.log('handleGetDatasetSchema');
      const res = await fetch('/data/data-category.json', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      const data = Array.isArray(json) ? json : (json.result ?? []);
      console.log('Result:', data);
      setDatasetSchema(data);
    } catch {
      setDatasetSchema([]);
    }
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 flex flex-col transition-transform duration-300 ease-out shadow-2xl ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ top: '0px', background: 'white' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
        <div className="flex items-center gap-2">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#888" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="text-sm font-semibold text-gray-700">{label}</span>
          <span className="text-xs text-gray-400 uppercase tracking-widest">/ SCHEMA</span>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '16px', lineHeight: 1, padding: '2px 6px' }}
        >
          ✕
        </button>
      </div>


      {/* Regular Table View */}
      {!isTransposed && datasetSchema.length > 0 && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Toolbar — always visible across the full width */}
          <div className="shrink-0 flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
            >
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </button>
            {!detailOpen && (
              <button
                onClick={() => setIsTransposed(true)}
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                Transpose View
              </button>
            )}
          </div>

          {/* Table + panels */}
          <div className="flex-1 flex overflow-hidden">

          {/* Table — full width normally, collapses to first column when detail is open */}
          <div className={`overflow-auto shrink-0 ${detailOpen ? 'w-48 border-r border-gray-200' : 'flex-1'}`}>
            <table className="min-w-full border-collapse">
              <thead className="sticky top-0 bg-gray-100 z-10">
                <tr>
                  {Object.keys(datasetSchema[0]).map((key, colIndex, arr) => {
                    if (detailOpen && colIndex !== 0) return null;
                    const isLastVisible = detailOpen ? colIndex === 0 : colIndex === arr.length - 1;
                    return (
                      <th
                        key={key}
                        className={`relative border-b border-gray-200 px-4 py-2 text-left text-xs font-medium whitespace-nowrap ${colIndex === 0 ? 'bg-white' : ''}`}
                      >
                        {key}
                        {!isLastVisible && (
                          <span className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-px bg-gray-300" />
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {datasetSchema.map((row, rowIndex) => {
                  const isActive = activeRowKey === String(rowIndex);
                  const hasSelection = activeRowKey !== null;
                  return (
                    <tr
                      key={rowIndex}
                      onClick={() => setActiveRowKey((prev) => prev === String(rowIndex) ? null : String(rowIndex))}
                      className={`${isActive ? 'cursor-pointer' : hasSelection ? 'cursor-not-allowed pointer-events-none' : 'cursor-pointer hover:bg-gray-50'}`}
                    >
                      {Object.entries(row).map(([key, value]: [string, any], colIndex) => {
                        if (detailOpen && colIndex !== 0) return null;
                        const rawText = value != null ? String(value) : '—';
                        const text = formatCellValue(key, rawText);
                        const colCount = Object.keys(row).length;
                        const isLastCol = detailOpen ? colIndex === 0 : colIndex === colCount - 1;
                        let cellClass = '';
                        if (!hasSelection) {
                          cellClass = colIndex === 0 ? 'bg-[#F2F5FF] text-gray-800' : 'text-gray-800';
                        } else if (isActive) {
                          cellClass = colIndex === 0 ? 'bg-blue-400 text-white' : 'bg-white text-gray-800';
                        } else {
                          cellClass = colIndex === 0 ? 'bg-blue-100 text-gray-400' : 'bg-gray-100 text-gray-400';
                        }
                        const borderClass = isActive
                          ? [
                              'border border-gray-200',
                              'border-t-2 border-t-gray-600 border-b-2 border-b-gray-600',
                              colIndex === 0 ? 'border-l-2 border-l-gray-600' : '',
                              isLastCol ? 'border-r-2 border-r-gray-600' : '',
                            ].join(' ')
                          : 'border border-gray-200';
                        return (
                          <td
                            key={`${rowIndex}-${colIndex}`}
                            className={`${borderClass} px-4 py-2 text-xs whitespace-nowrap ${cellClass} ${colIndex === 0 ? 'text-right w-20 font-medium' : ''}`}
                            title={text}
                          >
                            {text.length > 20 ? `${text.slice(0, 20)}...` : text}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detail Panel — shown when button is clicked */}
          {detailOpen && activeRowKey !== null && (() => {
            const row = datasetSchema[parseInt(activeRowKey)];
            const firstName = String(Object.values(row)[0] ?? '');
            return (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
                  <span className="text-sm font-semibold text-gray-700">{firstName}</span>
                  <button
                    onClick={() => setDetailOpen(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '16px', lineHeight: 1, padding: '2px 6px' }}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-auto px-6 py-5">
                  <div className="grid grid-cols-2 gap-x-10 gap-y-5">
                    {Object.entries(row).map(([key, value]) => {
                      const rawText = value != null ? String(value) : '—';
                      const text = formatCellValue(key, rawText);
                      return (
                        <div key={key} className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{key}</span>
                          <span className="text-sm text-gray-800">{text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Button panel — visible when detail is not open */}
          {!detailOpen && (
            <div className="w-24 shrink-0 flex flex-col items-center pt-6 border-l border-gray-200 bg-gray-50">
              <button
                disabled={activeRowKey === null}
                onClick={() => setDetailOpen(true)}
                className={`flex flex-col items-center gap-2 px-4 py-3 rounded-lg border text-xs font-medium transition-all ${
                  activeRowKey !== null
                    ? 'bg-white text-blue-600 border-blue-300 hover:bg-blue-50 cursor-pointer shadow-sm'
                    : 'bg-white text-gray-300 border-gray-200 cursor-not-allowed'
                }`}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Details
              </button>
            </div>
          )}

          </div>{/* end table+panels */}
        </div>
      )}

      {/* Transposed Table View */}
      {isTransposed && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Toolbar — always visible across the full width */}
          <div className="shrink-0 flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
            >
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Home
            </button>
            {!detailOpen && (
              <button
                onClick={() => setIsTransposed(false)}
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                Normal View
              </button>
            )}
          </div>

          {/* Table + panels */}
          <div className="flex-1 flex overflow-hidden">

          {/* Table — full width normally, collapses to field-name column when detail is open */}
          <div className={`overflow-auto shrink-0 ${detailOpen ? 'w-48 border-r border-gray-200' : 'flex-1'}`}>
            <table className="min-w-full border-collapse">
              <thead className="sticky top-0 bg-gray-100 z-10">
                <tr>
                  <th className="bg-white p-0 border-0" />
                  {!detailOpen && transposedData[0]?.values.map((value, index) => {
                    const isActiveCol = activeColIndex === index;
                    const hasSelection = activeColIndex !== null;
                    return (
                      <th
                        key={`header-${index}`}
                        onClick={() => setActiveColIndex((prev) => prev === index ? null : index)}
                        className={`border border-gray-200 px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                          !hasSelection
                            ? 'hover:bg-gray-100'
                            : isActiveCol
                            ? 'bg-blue-400 text-white border-t-2 border-t-gray-600 border-l-2 border-l-gray-600 border-r-2 border-r-gray-600'
                            : 'bg-gray-100 text-gray-400 pointer-events-none cursor-not-allowed'
                        }`}
                      >
                        {value ?? '—'}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {transposedData.map((row, rowIndex) => {
                  const isLastRow = rowIndex === transposedData.length - 1;
                  return (
                    <tr key={row.field || rowIndex}>
                      <td className="border border-gray-200 px-4 py-2 text-xs font-medium whitespace-nowrap bg-[#F2F5FF] text-right w-20">
                        {formatFieldName(row.field)}
                      </td>
                      {!detailOpen && row.values.map((value, valueIndex) => {
                        const isActiveCol = activeColIndex === valueIndex;
                        const hasSelection = activeColIndex !== null;
                        const rawText = value != null && value !== '' ? String(value) : '—';
                        const text = formatCellValue(row.field, rawText);
                        let cellClass = '';
                        if (!hasSelection) {
                          cellClass = 'text-gray-800 hover:bg-gray-50 cursor-pointer';
                        } else if (isActiveCol) {
                          cellClass = 'bg-white text-gray-800 cursor-pointer';
                        } else {
                          cellClass = 'bg-gray-100 text-gray-400 pointer-events-none cursor-not-allowed';
                        }
                        const borderClass = isActiveCol
                          ? ['border border-gray-200', 'border-l-2 border-l-gray-600 border-r-2 border-r-gray-600', isLastRow ? 'border-b-2 border-b-gray-600' : ''].join(' ')
                          : 'border border-gray-200';
                        return (
                          <td
                            key={`${row.field}-${valueIndex}`}
                            onClick={() => setActiveColIndex((prev) => prev === valueIndex ? null : valueIndex)}
                            className={`${borderClass} px-4 py-2 text-xs whitespace-nowrap ${cellClass}`}
                            title={text}
                          >
                            {text.length > 20 ? `${text.slice(0, 20)}...` : text}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detail Panel */}
          {detailOpen && activeColIndex !== null && (() => {
            const colName = String(transposedData[0]?.values[activeColIndex] ?? '');
            return (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
                  <span className="text-sm font-semibold text-gray-700">{colName}</span>
                  <button
                    onClick={() => setDetailOpen(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '16px', lineHeight: 1, padding: '2px 6px' }}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex-1 overflow-auto px-6 py-5">
                  <div className="grid grid-cols-2 gap-x-10 gap-y-5">
                    {transposedData.map((row) => {
                      const rawText = row.values[activeColIndex] != null ? String(row.values[activeColIndex]) : '—';
                      const text = formatCellValue(row.field, rawText);
                      return (
                        <div key={row.field} className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{formatFieldName(row.field)}</span>
                          <span className="text-sm text-gray-800">{text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Button panel */}
          {!detailOpen && (
            <div className="w-24 shrink-0 flex flex-col items-center pt-6 border-l border-gray-200 bg-gray-50">
              <button
                disabled={activeColIndex === null}
                onClick={() => setDetailOpen(true)}
                className={`flex flex-col items-center gap-2 px-4 py-3 rounded-lg border text-xs font-medium transition-all ${
                  activeColIndex !== null
                    ? 'bg-white text-blue-600 border-blue-300 hover:bg-blue-50 cursor-pointer shadow-sm'
                    : 'bg-white text-gray-300 border-gray-200 cursor-not-allowed'
                }`}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Details
              </button>
            </div>
          )}

          </div>{/* end table+panels */}
        </div>
      )}

      {datasetSchema.length === 0 && (
        <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
          No schema data available
        </div>
      )}

    </div>
  );
}
