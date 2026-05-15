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
    if ((key === 'description' || key === 'type') && value !== '-' && value !== '—')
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
      const res = await fetch('/data/data-category.json', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      const data = Array.isArray(json) ? json : (json.result ?? []);
      setDatasetSchema(data);
    } catch {
      setDatasetSchema([]);
    }
  };

  const allKeys = datasetSchema.length > 0 ? Object.keys(datasetSchema[0]) : [];
  const rowLabelKey = allKeys[0] ?? '';
  const dataColumnKeys = allKeys.slice(1);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 flex flex-col transition-transform duration-300 ease-out shadow-2xl ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ top: '0px', background: 'white' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between pl-14 pr-5 pt-10 pb-3 bg-white shrink-0">
        <div className="flex items-center gap-2 text-gray-600">
          <div style={{ width: '160px', minWidth: '160px' }} />
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="text-xs font-bold text-gray-600">/ USER FEATURE DEMAND</span>
          <span className="text-xs font-bold text-gray-600">/ SCHEMA</span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition text-base leading-none px-1"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          ✕
        </button>
      </div>

      {/* Regular Table View */}
      {!isTransposed && datasetSchema.length > 0 && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Toolbar — always visible, outside scroll */}
          <div className="shrink-0 flex items-center pl-14 pr-16 pt-0 pb-0 bg-white">
            <div style={{ width: '160px', minWidth: '160px' }} />
            <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-200 px-3 py-0">
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Home
              </button>
              {!detailOpen && (
                <button
                  onClick={() => setIsTransposed(true)}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
                >
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                  Transpose View
                </button>
              )}
            </div>
          </div>

          {/* Table + side panels */}
          <div className="flex-1 flex overflow-hidden">

            {/* Table */}
            <div className="flex-1 overflow-auto pl-14">
              <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '160px' }} />
                  {(detailOpen ? [] : dataColumnKeys).map((key, i) => (
                    <col key={key} style={i === 0 ? { width: '22%' } : undefined} />
                  ))}
                </colgroup>
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr>
                    <th className="border-b border-gray-200 border-r border-gray-200 border-t-0 border-l-0 bg-white" style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }} />
                    {(detailOpen ? [] : dataColumnKeys).map((key, i, arr) => (
                      <th
                        key={key}
                        className={`border-t border-b border-gray-200 px-4 py-2.5 text-left text-xs font-medium text-gray-500 whitespace-nowrap overflow-hidden text-ellipsis bg-[#F9F9F9] ${
                          i < arr.length - 1 ? 'border-r border-gray-100' : ''
                        }`}
                      >
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {datasetSchema.map((row, rowIndex) => {
                    const isActive = activeRowKey === String(rowIndex);
                    const hasSelection = activeRowKey !== null;
                    const nameVal = row[rowLabelKey] != null ? String(row[rowLabelKey]) : '-';
                    return (
                      <tr
                        key={rowIndex}
                        onClick={() => setActiveRowKey((prev) => prev === String(rowIndex) ? null : String(rowIndex))}
                        className={`${!hasSelection ? 'cursor-pointer hover:bg-gray-50' : isActive ? 'cursor-pointer' : 'cursor-default pointer-events-none'}`}
                      >
                        {/* Row label */}
                        <th
                          scope="row"
                          style={{ width: '160px', minWidth: '160px', maxWidth: '160px', textAlign: 'right' }}
                          className={`px-4 py-2.5 text-xs font-normal whitespace-nowrap border-b border-gray-100 border-r border-gray-200 border-l border-l-gray-200 ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : hasSelection
                              ? 'text-gray-300 bg-[#EAEEFF]'
                              : 'text-gray-700 bg-[#EAEEFF]'
                          }`}
                          title={nameVal}
                        >
                          {nameVal.length > 18 ? `${nameVal.slice(0, 18)}...` : nameVal}
                        </th>
                        {/* Data cells */}
                        {!detailOpen && dataColumnKeys.map((key, i) => {
                          const rawText = row[key] != null && row[key] !== '' ? String(row[key]) : '-';
                          const text = formatCellValue(key, rawText);
                          return (
                            <td
                              key={key}
                              title={text}
                              className={`px-4 py-2.5 text-xs truncate border-b border-gray-100 ${
                                i < dataColumnKeys.length - 1 ? 'border-r border-gray-100' : ''
                              } ${
                                isActive
                                  ? 'bg-blue-50 text-gray-700'
                                  : hasSelection
                                  ? 'text-gray-300 bg-white'
                                  : 'text-gray-700'
                              }`}
                            >
                              {text}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Detail panel */}
            {detailOpen && activeRowKey !== null && (() => {
              const row = datasetSchema[parseInt(activeRowKey)];
              const nameVal = String(row[rowLabelKey] ?? '');
              return (
                <div className="w-72 shrink-0 flex flex-col overflow-hidden border-l border-gray-200 bg-white">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 shrink-0">
                    <span className="text-sm font-semibold text-gray-700">{nameVal}</span>
                    <button
                      onClick={() => setDetailOpen(false)}
                      className="text-gray-400 hover:text-gray-600 transition text-base leading-none px-1"
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex-1 overflow-auto px-5 py-4">
                    <div className="flex flex-col gap-4">
                      {Object.entries(row).map(([key, value]) => {
                        const rawText = value != null ? String(value) : '-';
                        const text = formatCellValue(key, rawText);
                        return (
                          <div key={key} className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{key}</span>
                            <span className="text-xs text-gray-700">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Details sidebar button */}
            {!detailOpen && (
              <div className="w-16 shrink-0 flex flex-col items-center pt-6 border-l border-gray-100 bg-white">
                <button
                  disabled={activeRowKey === null}
                  onClick={() => setDetailOpen(true)}
                  className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium transition-colors ${
                    activeRowKey !== null
                      ? 'text-gray-500 hover:text-gray-800 cursor-pointer'
                      : 'text-gray-300 cursor-not-allowed'
                  }`}
                >
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Details
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Transposed Table View */}
      {isTransposed && (
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Toolbar — always visible, outside scroll */}
          <div className="shrink-0 flex items-center pl-14 pr-16 pt-0 pb-0 bg-white">
            <div style={{ width: '160px', minWidth: '160px' }} />
            <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-200 px-3 py-0">
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Home
              </button>
              {!detailOpen && (
                <button
                  onClick={() => setIsTransposed(false)}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
                >
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                  Normal View
                </button>
              )}
            </div>
          </div>

          {/* Table + panels */}
          <div className="flex-1 flex overflow-hidden">

            <div className={`overflow-auto shrink-0 pl-14 ${detailOpen ? 'w-48 border-r border-gray-200' : 'flex-1'}`}>
              <table className="min-w-max border-collapse">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr>
                    <th className="border-b border-gray-200 border-r border-gray-200 border-t-0 border-l-0 bg-white p-0" style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }} />
                    {!detailOpen && transposedData[0]?.values.map((value, index) => {
                      const isActiveCol = activeColIndex === index;
                      const hasSelection = activeColIndex !== null;
                      return (
                        <th
                          key={`header-${index}`}
                          onClick={() => setActiveColIndex((prev) => prev === index ? null : index)}
                          className={`border-t border-b border-gray-200 px-4 py-2.5 text-xs font-medium whitespace-nowrap cursor-pointer text-left ${
                            !hasSelection
                              ? 'text-gray-500 hover:bg-[#D8DAFF]'
                              : isActiveCol
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-300 pointer-events-none cursor-not-allowed'
                          } border-r border-gray-100 last:border-r-0 bg-[#EAEEFF]`}
                          title={String(value ?? '-')}
                        >
                          {(() => { const v = String(value ?? '-'); return v.length > 20 ? `${v.slice(0, 20)}...` : v; })()}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {transposedData.map((row, rowIndex) => (
                    <tr key={row.field || rowIndex}>
                      <td style={{ textAlign: 'right', width: '160px', minWidth: '160px', maxWidth: '160px' }} className="border-b border-gray-100 border-r border-gray-200 border-l border-l-gray-200 px-4 py-2.5 text-xs font-normal truncate text-gray-700 bg-white" title={formatFieldName(row.field)}>
                        {formatFieldName(row.field)}
                      </td>
                      {!detailOpen && row.values.map((value, valueIndex) => {
                        const isActiveCol = activeColIndex === valueIndex;
                        const hasSelection = activeColIndex !== null;
                        const rawText = value != null && value !== '' ? String(value) : '—';
                        const text = formatCellValue(row.field, rawText);
                        return (
                          <td
                            key={`${row.field}-${valueIndex}`}
                            onClick={() => setActiveColIndex((prev) => prev === valueIndex ? null : valueIndex)}
                            title={text}
                            className={`border-b border-gray-100 border-r border-gray-100 last:border-r-0 px-4 py-2.5 text-xs truncate ${
                              !hasSelection
                                ? 'text-gray-700 hover:bg-gray-50 cursor-pointer'
                                : isActiveCol
                                ? 'bg-blue-50 text-gray-700 cursor-pointer'
                                : 'text-gray-300 pointer-events-none cursor-not-allowed'
                            }`}
                          >
                            {text}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Transposed Detail Panel */}
            {detailOpen && activeColIndex !== null && (() => {
              const colName = String(transposedData[0]?.values[activeColIndex] ?? '');
              return (
                <div className="flex-1 flex flex-col overflow-hidden border-l border-gray-200 bg-white">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 shrink-0">
                    <span className="text-sm font-semibold text-gray-700">{colName}</span>
                    <button
                      onClick={() => setDetailOpen(false)}
                      className="text-gray-400 hover:text-gray-600 transition text-base leading-none px-1"
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex-1 overflow-auto px-5 py-4">
                    <div className="flex flex-col gap-4">
                      {transposedData.map((row) => {
                        const rawText = row.values[activeColIndex] != null ? String(row.values[activeColIndex]) : '—';
                        const text = formatCellValue(row.field, rawText);
                        return (
                          <div key={row.field} className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{formatFieldName(row.field)}</span>
                            <span className="text-xs text-gray-700">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Details sidebar button */}
            {!detailOpen && (
              <div className="w-16 shrink-0 flex flex-col items-center pt-6 border-l border-gray-100 bg-white">
                <button
                  disabled={activeColIndex === null}
                  onClick={() => setDetailOpen(true)}
                  className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium transition-colors ${
                    activeColIndex !== null
                      ? 'text-gray-500 hover:text-gray-800 cursor-pointer'
                      : 'text-gray-300 cursor-not-allowed'
                  }`}
                >
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Details
                </button>
              </div>
            )}

          </div>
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
