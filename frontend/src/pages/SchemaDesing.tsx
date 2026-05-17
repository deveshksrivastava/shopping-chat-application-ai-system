import React, { useEffect, useState } from "react";
// import { FolderIcon, fileIcon } from "components/product-icon";
import { FolderDashIcon, FileIconHorizontalSchema } from "./components/product-icon";

type DatasetSchemaModalProps = {
  isOpen: 'data' | 'schema' | null;
  onClose: () => void;
  selectedItem?: { name?: string; title?: string } | "THIS IS A TITLE" | null;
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
  const selectedDatasetItem = selectedItem && typeof selectedItem === 'object' ? selectedItem : null;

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
      <div className="flex items-center justify-between pl-6 pr-5 pt-10 pb-3 bg-white shrink-0">
          <div className="flex items-center gap-2">
              <div style={{ width: '160px', minWidth: '160px' }} />
              <FolderDashIcon />
              
              <span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M11.5 2.5L5.5 15.5" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
              </span>

              <span className="text-base font-semibold uppercase">
                  {selectedDatasetItem?.title}
              </span>

              <span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M11.5 2.5L5.5 15.5" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
              </span>

              <span className="text-base font-semibold uppercase">
                  SCHEMA
              </span>
          </div>

          <button
              onClick={onClose}
              className='flex flex-end'
              style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'black',
                  fontSize: '16px',
                  lineHeight: 1,
                  padding: '2px 4px'
              }}
          >
              X
          </button>
      </div>

      {/* Regular Table View */}
      {!isTransposed && datasetSchema.length > 0 && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8">

              {/* Toolbar - always visible, outside scroll */}
              <div className="shrink-0 flex items-center pl-6 pr-16 bg-white h-16">
                  <div style={{ width: '160px', minWidth: '160px' }} />

                  <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-300 px-3 py-2">
                      <button
                          onClick={onClose}
                          className="flex items-center gap-1.5 py-1 text-xs"
                      >
                          <FileIconHorizontalSchema p_color="black" width="18" height="18" />

                          <span className="text-base font-semibold uppercase">
                              {selectedDatasetItem?.title}
                          </span>
                      </button>

                      <div className="flex flex-row items-center">
                          <button
                              onClick={() => setIsTransposed(true)}
                              className="flex items-center gap-1.5 px-2 py-1 text-xs"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                  <path
                                      d="M19 10.5C19.2761 10.5 19.5 10.2761 19.5 10C19.5 9.72386 19.2761 9.5 19 9.5H3.4512 0.1583 13.6444 10.3536C17.0237 13.7300 17.3403 13.7300 17.5355 13.5355C17.7300 13.3403 17.7300 13.0237 17.5355 12.8284L10.1716 5.4644C10.0776 5.3706 9.9501 5.318 9.8175 5.318C9.6849 5.318 9.5574 5.3706 9.4645 5.4644L2.1005 12.8284C1.9058 13.0237 1.9058 13.3403 2.1005 13.5355C2.2953 13.7300 2.6118 13.7300 2.8071 13.5355L9.1716 7.1716"
                                      fill="black"
                                  />
                              </svg>
                              Transpose View
                          </button>

                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                              <path d="M0 17H17V5H1V17Z" fill="#C7C7C7" />
                              <path d="M0.1718 5L3.1718 4.4140 4.4140 1.1718H17V5H0.1718Z" fill="#C7C7C7" />
                              <path d="M7.8281 9L15.8281 9" fill="#C7C7C7" />
                              <path d="M0 17.8281L17 17.8281" fill="#C7C7C7" />
                          </svg>
                      </div>
                  </div>
              </div>

              {/* Table + side panels */}
              <div className="flex-1 min-h-0 flex overflow-hidden">

                  {/* Table */}
                  <div className="flex-1 min-h-0 overflow-auto pl-6">
                      <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
                          <colgroup>
                            <col style={{ width: '160px' }} />

                            {dataColumnKeys.map((key, i) => (
                                <col
                                    key={key}
                                    style={i === 0 ? { width: '22%' } : undefined}
                                />
                            ))}
                        </colgroup>

                        <thead className="sticky top-0 z-10 bg-gray-50">
                            <tr>
                                <th
                                    className="border-b h-12 border-b-gray-300 border-r border-r-gray-300 border-t-0 border-l-0 bg-white"
                                    style={{
                                        width: '160px',
                                        minWidth: '160px',
                                        maxWidth: '160px'
                                    }}
                                />

                                {dataColumnKeys.map((key, i, arr) => (
                                    <th
                                        key={key}
                                        className={`border-t border-b border-gray-300 px-4 py-2.5 text-left text-medium font-normal whitespace-nowrap leading-tight overflow-hidden text-ellipsis bg-[#F9F9F9] ${
                                            i < arr.length - 1
                                                ? 'border-r border-gray-300'
                                                : ''
                                        }`}
                                    >
                                        {key}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                         <tbody>
                              {datasetSchema.map((row, rowIndex) => {
                                  const nameVal =
                                      row[rowLabelKey] != null
                                          ? String(row[rowLabelKey])
                                          : "-";

                                  return (
                                      <tr key={rowIndex}>
                                          
                                          {/* Row label */}
                                          <th
                                              scope="row"
                                              style={{
                                                  width: '160px',
                                                  minWidth: '160px',
                                                  maxWidth: '160px',
                                                  textAlign: 'right'
                                              }}
                                              className="px-4 py-2.5 text-xs font-normal whitespace-nowrap border-b border-b-gray-300 border-r border-r-gray-300 border-l border-l-gray-300 bg-[#EAEEFF]"
                                              title={nameVal}
                                          >
                                              {nameVal.length > 18
                                                  ? `${nameVal.slice(0, 18)}...`
                                                  : nameVal}
                                          </th>

                                          {/* Data cells */}
                                          {!detailOpen &&
                                              dataColumnKeys.map((key, i) => {
                                                  const rawText =
                                                      row[key] != null
                                                          ? String(row[key])
                                                          : "-";

                                                  const text = formatCellValue(key, rawText);

                                                  return (
                                                      <td
                                                          key={key}
                                                          title={text}
                                                          className={`px-4 py-2.5 text-xs truncate border-b border-gray-300 ${
                                                              i < dataColumnKeys.length - 1
                                                                  ? 'border-r border-gray-300'
                                                                  : ''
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
                          <div className="w-72 shrink-0 flex flex-col overflow-hidden border-l border-gray-300 bg-white">
                              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-300 shrink-0">
                                  <span className="text-sm font-semibold">
                                      {nameVal}
                                  </span>

                                  <button
                                      onClick={() => setDetailOpen(false)}
                                      className="text-gray-400 hover:text-gray-600 transition text-base leading-none px-1"
                                      style={{
                                          background: 'none',
                                          border: 'none',
                                          cursor: 'pointer'
                                      }}
                                  >
                                      ✕
                                  </button>
                              </div>

                              <div className="flex-1 overflow-auto px-5 py-4">
                                  <div className="flex flex-col gap-4">
                                      {Object.entries(row).map(([key, value]) => {
                                          const text =
                                              formatCellValue(key, value != null ? String(value) : '-');

                                          return (
                                              <div key={key} className="flex flex-col gap-0.5">
                                                  <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                                                      {key}
                                                  </span>

                                                  <span className="text-xs">
                                                      {text}
                                                  </span>
                                              </div>
                                          );
                                      })}
                                  </div>
                              </div>
                          </div>
                      );
                  })()}


                  {/* Details sidebar button - hidden */}
                <div className="w-16 shrink-0 flex-col items-center pt-6 border-l border-gray-300 bg-white">
                    <button
                        disabled={activeRowKey === null}
                        onClick={() => setDetailOpen(true)}
                        className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium transition-colors ${
                            activeRowKey !== null
                                ? 'hover:text-gray-800 cursor-pointer'
                                : 'text-gray-300 cursor-not-allowed'
                        }`}
                    >
                        <svg
                            width="16"
                            height="16"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5a2 2 0 012 2"
                            />
                        </svg>

                        <span>Details</span>
                    </button>
                </div>
              </div>
          </div>
      )}













      {/* Transposed Table View */}
      {isTransposed && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8">

          {/* Toolbar — always visible, outside scroll */}
          <div className="shrink-0 flex items-center pl-6 pr-16 bg-white">
            <div style={{ width: '160px', minWidth: '160px' }} />
            <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-200 px-3 py-2">
              <button
                onClick={onClose}
                className="flex items-center gap-1.5 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="text-[13px] font-semibold">Home</span>
              </button>
              <button
                onClick={() => setIsTransposed(false)}
                className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition"
              >
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                Normal View
              </button>
            </div>
          </div>

          {/* Table + panels */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">

            <div className="pl-6 pr-16">
              <div className="overflow-x-auto">
                <table className="min-w-max border-collapse">
                    <thead className="sticky top-0 z-10 bg-gray-50">
                        <tr>
                            <th
                                className="border-b border-r border-gray-300 border-t-0 border-l-0 bg-white p-0"
                                style={{
                                    width: '160px',
                                    minWidth: '160px',
                                    maxWidth: '160px'
                                }}
                            />

                            {transposedData[0]?.values.map((value, index) => (
                                <th
                                    key={`header-${index}`}
                                    className="border-t border-b border-gray-300 px-4 py-2.5 text-left text-medium font-normal whitespace-nowrap leading-tight overflow-hidden text-ellipsis bg-[#EAEEFF]"
                                    title={String(value ?? '-')}
                                >
                                    {(() => {
                                        const v = String(value ?? '-');
                                        return v.length > 20
                                            ? `${v.slice(0, 20)}...`
                                            : v;
                                    })()}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {transposedData.map((row, rowIndex) =>
                            rowIndex === 0 ? null : (
                                <tr key={row.field || rowIndex}>
                                    <td
                                        style={{
                                            textAlign: 'right',
                                            width: '160px',
                                            minWidth: '160px',
                                            maxWidth: '160px'
                                        }}
                                        className="border-b border-b-gray-200 border-r border-r-gray-200 border-l border-l-gray-200 px-4 py-2.5 text-xs font-normal truncate bg-white"
                                        title={formatFieldName(row.field)}
                                    >
                                        {formatFieldName(row.field)}
                                    </td>

                                    {row.values.map((value, valueIndex) => {
                                        const rawText =
                                            value != null
                                                ? String(value)
                                                : "-";

                                        const text =
                                            formatCellValue(row.field, rawText);

                                        return (
                                            <td
                                                key={`${row.field}-${valueIndex}`}
                                                title={text}
                                                style={{
                                                    width: '160px',
                                                    minWidth: '160px',
                                                    maxWidth: '160px'
                                                }}
                                                className="border-b border-r border-gray-300 last:border-r-0 px-4 py-2.5 text-xs whitespace-nowrap overflow-hidden"
                                            >
                                                {text.length > 20
                                                    ? `${text.slice(0, 20)}...`
                                                    : text}
                                            </td>
                                        );
                                    })}
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
              </div>
            </div>

            {/* Transposed detail panel */}
            {detailOpen && activeColIndex !== null && (() => {
              const colName = String(transposedData[0]?.values[activeColIndex] ?? '');
              return (
                <div className="flex-1 flex flex-col overflow-hidden border-l border-gray-200 bg-white">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 shrink-0">
                    <span className="text-sm font-semibold text-gray-700">{colName}</span>
                    <button onClick={() => setDetailOpen(false)} className="text-gray-400 hover:text-gray-600 transition text-base leading-none px-1" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
                  </div>
                  <div className="flex-1 overflow-auto px-5 py-4">
                    <div className="flex flex-col gap-4">
                      {transposedData.map((row) => {
                        const text = formatCellValue(row.field, row.values[activeColIndex] != null ? String(row.values[activeColIndex]) : '—');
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

            {/* Details sidebar button — hidden */}
            <div className="hidden w-16 shrink-0 flex-col items-center pt-6 border-l border-gray-100 bg-white">
              <button
                disabled={activeColIndex === null}
                onClick={() => setDetailOpen(true)}
                className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium transition-colors ${
                  activeColIndex !== null ? 'text-gray-500 hover:text-gray-800 cursor-pointer' : 'text-gray-300 cursor-not-allowed'
                }`}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Details
              </button>
            </div>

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
