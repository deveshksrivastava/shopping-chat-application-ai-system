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
              <div className="shrink-0 flex items-center pl-6 pr-24 bg-white">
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















              {/* Table + detail button strip */}
              <div className="flex-1 min-h-0 flex overflow-hidden pr-8">

                  {/* Scrollable table area */}
                  {/* Table area — switches layout when detail panel is open */}
                  {detailOpen && activeRowKey !== null ? (
                      /* Detail open: label column on left, detail panel fills right */
                      <div className="flex-1 min-w-0 flex overflow-hidden pl-6">

                          {/* Left: scrollable label column */}
                          <div className="shrink-0 overflow-y-auto" style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}>
                              <div className="h-12 border-r border-gray-300 bg-white" />
                              {datasetSchema.map((row, rowIndex) => {
                                  const nameVal = row[rowLabelKey] != null ? String(row[rowLabelKey]) : '-';
                                  const isSelected = activeRowKey === String(rowIndex);
                                  const hasSelection = activeRowKey !== null;
                                  return (
                                      <div
                                          key={rowIndex}
                                          className={`px-4 py-2.5 text-xs font-normal whitespace-nowrap border-b border-b-gray-300 border-r border-r-gray-300 border-l border-l-gray-300 
                                            bg-[#EAEEFF] text-right cursor-pointer ${
                                              hasSelection && !isSelected ? 'text-gray-300' : ''
                                          } ${isSelected ? 'ring-1 ring-inset ring-red-500 relative z-10' : ''}`}
                                          style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}
                                          title={nameVal}
                                          onClick={() => {
                                              if (isSelected) { setActiveRowKey(null); setDetailOpen(false); }
                                              else { setActiveRowKey(String(rowIndex)); }
                                          }}
                                      >
                                          {nameVal.length > 18 ? `${nameVal.slice(0, 18)}...` : nameVal}
                                      </div>
                                  );
                              })}
                          </div>

                          {/* Right: detail panel fills the area from top */}
                          <div className="flex-1 min-w-0 overflow-auto">
                              {(() => {
                                  const row = datasetSchema[parseInt(activeRowKey)];
                                  const nameVal = String(row[rowLabelKey] ?? '');
                                  const getField = (label: string) => {
                                      const norm = (s: string) => s.toLowerCase().replace(/[\s_]+/g, '_');
                                      const key = Object.keys(row).find(k => norm(k) === norm(label));
                                      return key ? String(row[key] ?? '') : '';
                                  };
                                  const descVal = getField('description') || (dataColumnKeys[0] ? String(row[dataColumnKeys[0]] ?? '') : '');
                                  return (
                                      <div className="bg-[#F6F6F6] min-h-full">
                                          <div className="flex flex-row gap-1">
                                              <div className="w-1/3  p-10 py-12.5">
                                                  <div className="text-3xl leading-8 font-bold uppercase">{nameVal}</div>
                                                  <div className="pt-5 text-sm font-normal">{descVal}</div>
                                              </div>
                                              <div className="w-1/3  p-10 py-12.5">
                                                  <div className="inline-flex flex-col justify-start gap-2.5">
                                                      <div className="text-base leading-8 font-bold uppercase">Metadata</div>
                                                      {[
                                                          'Type',
                                                          'Source Name',
                                                          'Reference Flag',
                                                          'Reference Value',
                                                          'Critical Data Element Flag',
                                                          'Special Handling Category',
                                                          'Business Data Attribute',
                                                          'Data Quality',
                                                      ].map((label) => (
                                                          <React.Fragment key={label}>
                                                              <div>{label}</div>
                                                              <div className=" bg-white px-2.5 py-1.5 text-base font-semibold">
                                                                  {getField(label)}
                                                              </div>
                                                          </React.Fragment>
                                                      ))}
                                                  </div>
                                              </div>
                                              <div className="w-1/3 p-10 py-12.5">
                                              </div>
                                          </div>
                                      </div>
                                  );
                              })()}
                          </div>












                      </div>
                  ) : (
                      /* Normal table: full-width rows, single red ring on selected row */
                      <div className="flex-1 min-w-0 overflow-auto pl-6">

                          {/* Sticky full-width header row */}
                          <div
                              className="sticky top-0 z-20 flex bg-white"
                              style={{ boxShadow: 'inset 0 -1px 0 #d1d5db' }}
                          >
                              <div
                                  className="sticky left-0 z-10 shrink-0 h-12 bg-white border-r border-r-gray-300"
                                  style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}
                              />
                              {dataColumnKeys.map((key, i, arr) => (
                                  <div
                                      key={key}
                                      className={`border-t border-gray-300 text-left font-normal bg-[#F9F9F9] flex-1 min-w-0 flex items-center ${
                                          i < arr.length - 1 ? 'border-r border-gray-300' : ''
                                      }`}
                                  >
                                      <span className="px-4 py-2.5 whitespace-nowrap leading-tight overflow-hidden text-ellipsis flex-1 min-w-0">
                                          {key}
                                      </span>
                                      {/* <div data-property-1="Active" className="inline-flex items-center justify-start gap-2.5 self-stretch px-0.75">
                                          <div className="flex items-center justify-start gap-2.5 self-stretch rounded-[3px] outline-1 outline-[#c7c7c7]" />
                                      </div> */}
                                  </div>
                              ))}
                          </div>

                          {/* Full-width data rows — single ring spans label + data cells */}
                          {datasetSchema.map((row, rowIndex) => {
                              const nameVal = row[rowLabelKey] != null ? String(row[rowLabelKey]) : '-';
                              const isSelected  = activeRowKey === String(rowIndex);
                              const hasSelection = activeRowKey !== null;
                              return (
                                  <div
                                      key={rowIndex}
                                      className={`flex cursor-pointer relative ${
                                          isSelected
                                              ? 'ring-1 ring-gray-400 border-b border-b-gray-400 z-10'
                                              : 'border-b border-b-gray-300'
                                      }`}
                                      onClick={() => {
                                          if (isSelected) { setActiveRowKey(null); setDetailOpen(false); }
                                          else { setActiveRowKey(String(rowIndex)); }
                                      }}
                                  >
                                      <div
                                          className={`sticky left-0 z-10 shrink-0 px-4 py-2.5 text-xs font-normal whitespace-nowrap border-r border-r-gray-300 border-l border-l-gray-300 bg-[#EAEEFF] text-right ${
                                              hasSelection && !isSelected ? 'text-gray-300' : ''
                                          }`}
                                          style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}
                                          title={nameVal}
                                      >
                                          {nameVal.length > 18 ? `${nameVal.slice(0, 18)}...` : nameVal}
                                      </div>
                                      {dataColumnKeys.map((key, i) => {
                                          const rawText = row[key] != null ? String(row[key]) : '-';
                                          const text = formatCellValue(key, rawText);
                                          return (
                                              <div
                                                  key={key}
                                                  title={text}
                                                  className={`text-xs flex-1 min-w-0 flex items-center ${
                                                      i < dataColumnKeys.length - 1 ? 'border-r border-gray-300' : ''
                                                  } ${isSelected ? 'bg-white' : ''}`}
                                              >
                                                  <span className={`px-4 py-2.5 truncate flex-1 min-w-0 ${
                                                      hasSelection && !isSelected ? 'text-gray-300' : ''
                                                  }`}>
                                                      {text}
                                                  </span>
                                                  {/* <div data-property-1="Passive" className="inline-flex items-center justify-start gap-2.5 self-stretch px-0.75">
                                                      <div className="flex items-center justify-start gap-2.5 self-stretch rounded-[3px] bg-[#c7c7c7] outline-1" />
                                                  </div> */}
                                              </div>
                                          );
                                      })}
                                  </div>
                              );
                          })}

                      </div>
                  )}

                  {/* RIGHT: Detail button strip — fixed, never scrolls away */}
                  <div className="shrink-0 flex flex-col items-center bg-white border-l border-gray-200" style={{ width: '64px' }}>
                      <div className="h-12 w-full border-b border-gray-200" />
                      <button
                          disabled={activeRowKey === null}
                          onClick={() => setDetailOpen(prev => !prev)}
                          className={`flex flex-col items-center gap-1.5 py-3 px-1 text-[11px] font-medium transition-colors ${
                              activeRowKey !== null
                                  ? detailOpen
                                      ? 'text-blue-600 cursor-pointer'
                                      : 'text-gray-600 hover:text-gray-900 cursor-pointer'
                                  : 'text-gray-300 cursor-not-allowed'
                          }`}
                          style={{ background: 'none', border: 'none' }}
                      >
                          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          Detail
                      </button>
                  </div>

              </div>
          </div>
      )}


      {/* Transposed Table View */}
{isTransposed && (
  <div className="grid grid-cols-[96px_1fr]">
    <div>
      <div className="flex min-h-0  flex-col overflow-hidden pt-9">
        
        {/* Toolbar - Transpose View & Normal View */}
        <div
          className={`shrink-0 flex items-center pl-0 pr-24 bg-white`}
          style={{ width: '160px', minWidth: '160px' }}
        >
          <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-300 px-3 py-2">
            
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 py-1 text-xs"
            >
              <FilledChevronHorizontalSchema
                p_color="black"
                width="16"
                height="16"
              />
              <span className="text-black text-base font-semibold uppercase">
                {selectedDatasetItem.title}
              </span>
            </button>

            <div className="flex flex-row items-center">
              <button
                onClick={() => setIsTransposed(false)}
                className="flex items-center gap-1.5 px-2 py-1 text-xs"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="..." fill="black" />
                </svg>

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                >
                  <path d="..." fill="#C7C7C7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Table / Panels */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden pl-0 pr-24">
          <div
            className={`flex-auto ${
              detailOpen && activeColIndex !== null
                ? 'shrink-0'
                : 'flex-1'
            }`}
          >
            
            {/* Header Row */}
            <div className="sticky top-2.5 flex bg-gray-50">
              <div
                className="border-r border-gray bg-white p0 shrink-0 flex flex-row"
                style={{
                  width: '160px',
                  minWidth: '160px',
                  maxWidth: '160px',
                }}
              >
                {transposedData[0]?.values.map((value, index) => {
                  const isColSelected = activeColIndex === index;
                  return (
                    <div
                      key={`header-${index}`}
                      onClick={() =>
                        setActiveColIndex(
                          activeColIndex === index ? null : index
                        )
                      }
                      className={`
                        border-t border-gray-300 px-4 py-2.5 text-left
                        text-normal whitespace-nowrap leading-tight
                        overflow-hidden text-ellipsis
                        cursor-pointer select-none
                        ${
                          isColSelected
                            ? 'border-b border-l border-r border-t-gray-500 border-r-gray-500'
                            : 'border-b border-gray-300'
                        }
                        ${
                          activeColIndex !== null && !isColSelected
                            ? 'text-gray-300'
                            : ''
                        }
                      `}
                      style={{
                        width: '160px',
                        minWidth: '160px',
                        maxWidth: '160px',
                      }}
                      title={String(value ?? '')}
                    >
                      {(() => {
                        const v = String(value ?? '');
                        return v.length > 20
                          ? `${v.slice(0, 20)}...`
                          : v;
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>

            {detailOpen && activeColIndex !== null && (() => {
              return (
                <div className="bg-[#f6f6f6] min-h-full">
                  <div className="flex-row gap-1 pr-20">
                    
                    <div className="w-1/3 p-10 py-12.5">
                      <div className="text-3xl leading-8 font-bold uppercase">
                        {nameVal}
                      </div>

                      <div className="pt-5 text-s0 font-normal">
                        {descVal}
                      </div>
                    </div>

                    <div className="w-1/3 p-10 py-12.5">
                      <div className="inline-flex flex-col justify-start gap-2.5">
                        
                        <div className="text-base leading-8 font-bold uppercase">
                          Metadata
                        </div>

                        {[
                          'Type',
                          'Source Name',
                          'Unit',
                          'Reference Flag',
                          'Reference Value',
                          'Critical Data Element Flag',
                          'Special Handling Category',
                          'Type',
                        ].map((label) => (
                          <React.Fragment key={label}>
                            <div>{label}</div>

                            <div className="bg-white px-2.5 py-1.5 h-8 text-base font-semibold">
                              {getField(label)}
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="w-1/3 p-10 py-12.5"></div>
                  </div>
                </div>
              );
            })()}

            {/* Body Row */}
            {transposedData.map((row, rowIndex) =>
              rowIndex === 0 ? null : (
                <div
                  key={row.field || rowIndex}
                  className="flex"
                >
                  <div
                    className={`
                      border-t border-b-gray-200 border-r
                      border-r-gray-300 px-4 py-2.5 text-xs font-normal
                      truncate bg-white shrink-0 text-right
                      ${
                        activeColIndex !== null
                          ? 'text-gray-300'
                          : 'text-gray-300'
                      }
                    `}
                    style={{
                      width: '160px',
                      minWidth: '160px',
                      maxWidth: '160px',
                    }}
                    title={formatFieldName(row.field)}
                  >
                    {formatFieldName(row.field)}
                  </div>

                  {row.values.map((value, valueIndex) => {
                    const rawText =
                      value !== null ? String(value) : '';
                    const text =
                      formatCellValue(row.field, rawText);

                    const isColSelected =
                      activeColIndex === valueIndex;

                    const isLastBodyRow =
                      rowIndex === transposedData.length - 1;

                    return (
                      <div
                        key={`${row.field}-${valueIndex}`}
                        title={text}
                        onClick={() =>
                          setActiveColIndex(
                            activeColIndex === valueIndex
                              ? null
                              : valueIndex
                          )
                        }
                        className={`
                          border-b border-gray-300 last:border-0
                          px-4 py-2.5 text-xs whitespace-nowrap
                          overflow-hidden shrink-0 cursor-pointer
                          select-none
                          ${
                            isColSelected
                              ? 'bg-white border-l border-r border-r-gray-500 border-gray-500'
                              : isLastBodyRow
                              ? 'border-b border-b-gray-500'
                              : 'border-b border-b-gray-200'
                          }
                          ${
                            activeColIndex !== null
                              ? 'text-gray-300'
                              : ''
                          }
                        `}
                        style={{
                          width: '160px',
                          minWidth: '160px',
                          maxWidth: '160px',
                        }}
                      >
                        {text.length > 20
                          ? `${text.slice(0, 20)}...`
                          : text}
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>

          {/* Details Sidebar Button - Hidden */}
          <div
            className="w-16 shrink-0 flex-col items-center pt-6 bg-white"
            style={{
              width: '74px',
              visibility:
                activeColIndex !== null
                  ? 'visible'
                  : 'hidden',
            }}
          >
            <button
              disabled={activeColIndex === null}
              onClick={() =>
                setDetailOpen((prev) => !prev)
              }
              className={`
                flex flex-col items-center gap-1.5 py-2 px-1
                text-[11px] font-medium transition-colors
                ${
                  activeColIndex !== null
                    ? 'hover:text-gray-800 cursor-pointer'
                    : 'text-gray-300 cursor-not-allowed'
                }
              `}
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
                  d="M9 5H7a2 2 0 00-2 2v12..."
                />
              </svg>

              Details
            </button>
          </div>
        </div>

        {datasetSchema.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            No schema data available
          </div>
        )}
      </div>
    </div>
  </div>
)}
