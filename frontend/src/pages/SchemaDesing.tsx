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

  const TABLE_ROW_WIDTH = 'calc(160px + (100% -160px) * 0.66)';
  const getColumnWidth = (key: string): string | null => {
    const norm = key.toLowerCase().replace(/[\s_]+/g, '_');
    
    if (norm === 'description') return 'max(calc((60% - 160px) * 0.7), 80px)';
    if (norm === 'type') return 'max(calc((60% - 160px) * 0.15), 90px)';
    if (norm === 'source_name') return 'max(calc((100% - 160px) * 0.15), 160px)';
    return null;
  };

  // Description keeps its proportional width on wide screens but is allowed to
  // grow into leftover space when the viewport shrinks; Type / Source Name stay fixed.
  const getColumnStyle = (key: string): React.CSSProperties | undefined => {
    const width = getColumnWidth(key);
    if (!width) return undefined;
    const norm = key.toLowerCase().replace(/[\s_]+/g, '_');
    if (norm === 'description') return { flexGrow: 1, flexShrink: 0, flexBasis: width, minWidth: '80px' };
    return { width, minWidth: width, maxWidth: width };
  };

  // Right-hand filler: present on wide screens (per design), collapses to zero
  // before the data columns start losing space on smaller screens.
  const FILLER_STYLE: React.CSSProperties = { flexGrow: 0, flexShrink: 1, flexBasis: 'max(0px, calc(100% - 1024px))', minWidth: 0 };

  const allKeys = datasetSchema.length > 0 ? Object.keys(datasetSchema[0]) : [];
  const rowLabelKey = allKeys[0] ?? '';
  const dataColumnKeys = allKeys.slice(1);

  // Breadcrumb label is derived from the selection index, never stored alongside
  // it: every cell in a column selects that whole column, so the label always
  // comes from the column's header cell, whichever cell was clicked.
  const selectedColName =
    activeColIndex !== null ? String(transposedData[0]?.values[activeColIndex] ?? '') : '';
  const selectedRowName =
    activeRowKey !== null ? String(datasetSchema[Number(activeRowKey)]?.[rowLabelKey] ?? '') : '';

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
              {(activeRowKey !== null || activeColIndex !== null )&& <>
                <span>/</span>
                <span>{isTransposed ? selectedColName : selectedRowName}</span>
              </>}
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
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8 pb-8">

              {/* Toolbar - always visible, outside scroll */}
              <div className="shrink-0 flex items-center pl-[23px] pr-[95px] bg-white">
                  <div style={{ width: '160px', minWidth: '160px' }} />

                  <div className="flex flex-1 items-center justify-between border-t border-l border-r bg-gray-300 border-gray-300 px-3 py-2">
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
                              className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-700 hover:text-gray-900"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="none">
                                  <path d="M4 7h9l-2.5-2.5M4 7l2.5 2.5M16 13H7l2.5 2.5M16 13l-2.5-2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              Transpose View
                          </button>
                      </div>
                  </div>
              </div>

              {/* Table + detail button strip */}
              <div className="flex-1 min-h-0 flex overflow-hidden pr-8 pl-6">

                  {/* Scrollable table area */}
                  {/* Table area — switches layout when detail panel is open */}
                  {detailOpen && activeRowKey !== null ? (
                      /* Detail open: label column on left, detail panel fills right */
                      <div className="flex-1 min-w-0 flex overflow-hidden">

                          {/* Left: scrollable label column */}
                          <div className="shrink-0 min-w-0 min-h-0 scroll-bar-schema">
                              <div className="h-12 border-r border-gray-300 bg-white" />
                              {datasetSchema.map((row, rowIndex) => {
                                const nameVal = row[rowLabelKey] != null
                                    ? String(row[rowLabelKey])
                                    : "-";
                                const isSelected = activeRowKey === String(rowIndex);
                                const hasSelection = activeRowKey !== null;

                                return (
                                  <div
                                    id="detailMenu"
                                    key={rowIndex}
                                    className={`flex justify-end sticky left-0 z-10 px-5 py-1.5 items-center 
                                      min-h-0 w-[160px] overflow-hidden text-right cursor-pointer 
                                      font-normal text-xs border-t border-r border-gray-300 text-wrap break-all
                                      ${
                                        hasSelection && !isSelected
                                          ? "opacity-50"
                                          : "bg-[#EAEFFF] opacity-100"
                                      }`}
                                    style={{ width: "160px" }}
                                    title={nameVal}
                                    onClick={() => {
                                      if (isSelected) {
                                        setActiveRowKey(null);
                                        setDetailOpen(false);
                                      } else {
                                        setActiveRowKey(String(rowIndex));
                                      }
                                    }}
                                  >
                                    {nameVal.length > 15
                                      ? `${nameVal.slice(0, 15)}...`
                                      : nameVal}
                                  </div>
                                );
                              })}
                          </div>

                          {/* Right: detail panel fills the area from top */}
                            <div className="flex-1 min-w-0 scroll-bar-schema">
                              {(() => {
                                const row = datasetSchema[parseInt(activeRowKey)]
                                const nameVal = String(row[rowLabelKey] ?? "");
                                const getField = (label: string) => {
                                  const norm = (s: string) => s.toLowerCase().replace(/[\s_/-]+/g, "_")
                                  const key = Object.keys(row).find(k => norm(k) === norm(label))
                                  return key ? String(row[key] ?? "") : "";
                                };
                                const descVal = getField("description") || (dataColumnKeys[0] ? String(row[dataColumnKeys[0]] ?? "") : "")
                                return (
                                  <div id="DetailsPanel" className="bg-[#f6f6f6] min-h-full">
                                    <div className="flex flex-1 flex-row gap-12">
                                      <div className="flex flex-1 flex-col w-1/3 p-5 gap-5">
                                        <div className="justify-start text-black text-3xl font-bold uppercase leading-8 break-all">{nameVal}</div>
                                        <div className="text-black text-sm font-normal">{descVal}</div>
                                      </div>
                                      <div className="flex flex-1 flex-col w-1/3 py-5 gap-3">
                                        <div className="inline-flex flex-col justify-start gap-2.5">
                                          {[
                                            "Type",
                                            "Source Name",
                                          ].map((label) => (
                                            <React.Fragment key={label}>
                                              <div>{label}</div>
                                              <div className="bg-white px-2.5 py-1.5 min-h-8 text-base font-semibold break-words break-all">{getField(label).length ? getField(label) : "-"}</div>
                                            </React.Fragment>
                                          ))}
                                        </div>
                                      </div>
                                      <div className="flex flex-1 flex-col w-1/3 p-5"></div>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>

                      </div>
                  ) : (
                      <div className="flex-1 min-w-0 overflow-auto">
                        {/* header row */}
                        <div className="sticky top-0 z-20 flex bg-white "
                            style={{ boxShadow: 'inset 0 -1px 0 #d1d5db' }}>
                            <div
                                className="sticky left-0 z-10 shrink-0 border-r border-r-gray-300 bg-white"
                                style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}
                            />
                               {dataColumnKeys.map((key, i, arr) => {
                                console.log("key", key)

                                const fixedWidth = getColumnWidth(key);

                                return (
                                  <div
                                    className={`${
                                      fixedWidth ? 'shrink-0' : 'min-w-0 flex-1'
                                    } flex items-center border-t border-b bg-[#f6f6f6]
                                    ${i < arr.length - 1 ? 'header-cell' : 'border-r'}`}
                                    style={getColumnStyle(key)}
                                  >
                                    <div
                                      key={key}
                                      className={'flex min-w-0 flex-1 items-center font-normal'}

                                      // style={{
                                      //   width: '450px',
                                      //   minWidth: '450px',
                                      // }}
                                    >
                                      <span className="min-w-0 flex-1 text-[14px] overflow-hidden px-4 py-2.5 leading-tight text-wrap">
                                        {key}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            <div className="bg-gray-100 border-t border-r border-gray-300" style={FILLER_STYLE} />
                        </div>

                        {/* row in normal view without first row */}
                        {datasetSchema.map((row, rowIndex) => {
                          const nameVal = row[rowLabelKey] != null ? String(row[rowLabelKey]) : '-';
                          const isSelected = activeRowKey === String(rowIndex)
                          const hasSelection = activeRowKey !== null
                          return (
                            <div key={rowIndex} id="RowB4Select"
                              className={`flex relative z-10`}
                              onClick={() => {
                                if (isSelected) { setActiveRowKey(null); setDetailOpen(false) }
                                else { setActiveRowKey(String(rowIndex)) }
                              }}>
                              <div id="RowHeaderB4Sclt"
                                className={`flex justify-end sticky left-0 z-10 px-5 py-1.5 items-center
                                  shrink-0 w-[160px] overflow-hidden text-right
                                  cursor-pointer font-normal text-xs border-t border-r border-l border-b text-wrap break-all
                                  bg-[#EAEEFF]
                                  ${isSelected?'border-gray-400 bg-[#EAEEFF]':hasSelection?'border-gray-300 opacity-50':'border-gray-300'}`}
                                style={isSelected ? { boxShadow: 'inset 0 1px 0 0 #9ca3af, inset 0 -1px 0 0 #9ca3af, inset 1px 0 0 0 #9ca3af, inset -1px 0 0 0 #9ca3af' } : undefined}
                                title={nameVal}
                              >
                                {nameVal}
                              </div>
                              {dataColumnKeys.map((key, i) => {
                                const rawText = row[key] != null ? String(row[key]) : '-';
                                const text = formatCellValue(key, rawText)
                                const fixedWidth = getColumnWidth(key);
                                return (
                                  <div
                                    key={key}
                                    title={text}
                                    className={`px-4 py-1.5 text-xs flex relative items-center
                                            ${i < dataColumnKeys.length - 1 ? 'header-cell-normal' : isSelected ? '' : 'border-r border-gray-300'}
                                            ${isSelected ? 'bg-white' : 'border-b border-gray-300'}
                                            ${fixedWidth ? 'shrink-0' : 'min-w-0 flex-1'}
                                          `}
                                    style={{
                                      ...(getColumnStyle(key) ?? {}),
                                      ...(isSelected
                                        ? {
                                            boxShadow:
                                              'inset 0 1px 0 0 #9ca3af, inset 0 -1px 0 0 #9ca3af' +
                                              (i === dataColumnKeys.length - 1 ? ', inset -1px 0 0 0 #9ca3af' : ''),
                                          }
                                        : {}),
                                    }}
                                  >
                                    <span className={`py-1.5 truncate flex-1 min-w-0 ${hasSelection && !isSelected ? 'text-gray-400' : ''}`}>
                                      {text}
                                    </span>
                                  </div>
                                )
                              })}
                              <div className={`flex bg-gray-100 border-r border-gray-300 ${rowIndex === datasetSchema.length-1?'border-b border-gray-300':''}`} style={FILLER_STYLE}/>
                            </div>
                          )
                        })}
                          </div>
                        )}

                        {/* Details button */}
                        <div className="flex w-16 shrink-0 flex-col items-center px-5 bg-white">
                          <button
                            disabled={activeRowKey === null}
                            onClick={() => setDetailOpen((prev) => !prev)}
                            className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium text-black
                              ${
                                activeRowKey !== null
                                  ? detailOpen
                                    ? "cursor-pointer border-purple border-b-[3px]"
                                    : "opacity-50 hover:opacity-100 hover:border-b-[3px] border-dap-tag-grey cursor-pointer"
                                  : "opacity-0"
                              }`}
                          >
                            {/* <SchemaDetailsIcon /> */}
                            More Details
                          </button>
                          </div>

                      </div>
                  </div>
              )}


      {/* Transposed Table View */}
{/* Transposed Table View */}
{isTransposed && (
  <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8">

    {/* Toolbar - Transpose button */}
    <div className="shrink-0 flex items-center pl-[24px] pr-24 bg-white">
      <div style={{ width: '160px', minWidth: '160px' }} />

      <div className="flex flex-1 items-center justify-between border-t border-l border-r bg-[#F9F9F9] border-gray-300 px-3 py-2">

            <div
              // onClick={onClose}
              className="flex items-center gap-1.5 py-1 text-xs"
            >
              <FileIconHorizontalSchema p_color="black" width="18" height="18" />

              <span className="text-back text-base font-semibold uppercase">
                {selectedDatasetItem?.title}
              </span>
            </div>

              <div className="flex items-center gap-[16px]">
                {detailOpen && (
                  <button
                    onClick={() => setDetailOpen(true)}
                    className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 hover:text-gray-900"
                  >
                    Close Detail
                  </button>
                )}
                <button
                  onClick={() => setIsTransposed(false)}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs text-gray-600 hover:text-gray-900"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3L3 10l7 7M3 10h14" stroke="black" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Normal View
                </button>
              </div>
          </div>
        </div>

        {/* Table + rows and column / panels */}
        <div className="flex-1 min-h-0 flex overflow-hidden">

          <div className="flex-1 min-w-0 flex flex-col overflow-hidden pl-6 pr-4">
            <div
              className={`flex overflow-hidden ${
                detailOpen && activeColIndex !== null
                  ? 'shrink-0'
                  : 'flex-1'
              }`}
            >

              {/* Fixed label column */}
              <div
                className={`shrink-0 flex flex-col ${activeColIndex === null? 'mt-[40.5px]' : 'mt-[43px]'}  border-t border-t-gray-200`}
                style={{
                  width: '160px',
                  minWidth: '160px',
                  maxWidth: '160px',
                }}
              >

                {!(detailOpen && activeColIndex !== null) &&
                  transposedData.map((row, rowIndex) =>
                    rowIndex === 0 ? null : (
                      <div
                        // key={row.field}
                        className={`border-b border-gray-200 border-r bg-white border-r-gray-200 border-l border-l-gray-200 px-4 
                          py-2.5 text-xs font-normal truncate shrink-0 text-right
                          ${activeColIndex !== null ?'text-gray-300':''}`}
                        title={formatFieldName(row.field)}
                      >
                        {formatFieldName(row.field)}
                      </div>
                    )
                  )}
              </div>

              {/* Scrollable data columns */}
              <div className={`flex-1 scroll-bar-schema ${detailOpen}?'':'h-[169px]'`}>
                <div className="inline-flex flex-col min-w-max">

                  {/* Header row */}
                  <div className="sticky top-0 z-10 flex bg-gray-50" style={{ boxShadow: 'inset-0 0 -1px #d1d5bd' }}>
                    {transposedData[0]?.values.map((value, index) => {
                      const isColSelected = activeColIndex === index;
                      const isLast = index === transposedData[0]?.values.length - 1;
                      const isSelected = activeColIndex === index;
                      const isPrevToSelected = activeColIndex === index + 1;
                      const showSeparator = !isLast && !isSelected && !isPrevToSelected;
                      return (
                        <div
                          key={index}
                          className={`shrink-0 bg-[#EAEEFF] cursor-pointer overflow-hidden border-gray-300
                                  ${index === 0 ? 'border-l' : ''}
                                  ${isLast ? 'border-r' : ''}
                                  ${!isColSelected ? 'border-t border-b border-gray-300' : ''}
                                  ${showSeparator ? 'header-cell header-cell-tall' : ''}
                                `}
                          style={{
                            width: '450px',
                            minWidth: '450px',
                            ...(isColSelected ? {
                              borderTop: '2px solid #818181',
                              borderLeft: '2px solid #818181',
                              borderRight: '2px solid #818181',
                              borderBottom: '2px solid #9EA7D4'
                            } : {})
                          }}
                          title={String(value ?? '-')}
                          onClick={() => setActiveColIndex(activeColIndex === index ? null : index)}
                        >
                          <div key={index} className="flex min-w-0 flex-1 items-center text-left font-normal"
                            style={{ width: '450px', minWidth: '450px', maxWidth: '450px' }} title={String(value ?? '-')}>
                            <span className="block min-w-0 flex-1 overflow-hidden px-4 py-2.5 leading-tight text-ellipsis whitespace-nowrap cursor-pointer">
                              {value}/
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Data Row */}
                  {!(detailOpen && activeColIndex !== null) &&
                    transposedData.map((row, rowIndex) =>
                      rowIndex === 0 ? null : (
                        <div key={row.field || rowIndex} className="flex">
                          {row.values.map((value, valueIndex) => {

                            const rawText =
                              value != null ? String(value) : '';

                            const text = formatCellValue(
                              row.field,
                              rawText
                            );

                            const isColSelected =
                              activeColIndex === valueIndex;

                            const isLastBodyRow =
                              rowIndex === transposedData.length - 1;

                            return (
                              <div
                                key={`${row.field}-${valueIndex}`}
                                title={text}
                                onClick={() =>
                                  setActiveColIndex(activeColIndex === valueIndex ? null : valueIndex)
                                }
                                className={`px-4 py-2.5 ${isColSelected ? 'relative':''} text-xs whitespace-nowrap overflow-hidden shrink-0 select-none cursor-pointer
                                  ${isColSelected ? `bg-white border-l border-r border-l-[#818181] border-r-[2px] border-l-[2px] border-r-[#818181]
                                    ${isLastBodyRow 
                                      ? 'border-b border-b-[2px] border-b-[#818181]'
                                      : 'border-b border-gray-200'
                                    }`
                                    : `border-b border-gray-200 last:border-r-0 ${setActiveColIndex !== null? 'text-grey-300' : ''}`
                                    }`}
                                style={{
                                  width: '450px',
                                  minWidth: '450px',
                                  maxWidth: '450px',
                                  borderRightWidth: row.values.length -1 === valueIndex ? 'thin' : 'none'
                                }}
                              >
                                {/* {!(
                                  valueIndex === row.values.length -1 ||
                                  activeColIndex === valueInde ||
                                  activeColIndex === valueIndex +1) &&(
                                    <div className='absolute right-0 mt-[8px] h-[75%] bg-mid-grey -translate-y-1/2'></div>     
                                )
                                } */}
                                <span className="py-2.5 truncate flex-1 min-w-0">
                                  {text.length > 60
                                    ? `${text.slice(0, 60)}...`
                                    : text}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )
                    )}
                </div>
              </div>
            </div>
          </div>

          {/* Details sidebar button - hidden */}
          <div
            className="shrink-0 flex flex-col items-center pt-6 border-gray-300 bg-white"
            style={{
              width: '80px',
              visibility:
                activeColIndex !== null ? 'visible' : 'hidden',
            }}
          >
            <button
              disabled={activeColIndex === null}
              onClick={() => setDetailOpen((pre) => !pre)}
              className={`flex flex-col items-center gap-1.5 py-2 px-1 text-[11px] font-medium transition-colors
                ${
                  detailOpen
                    ? 'cursor-pointer border-purple border-b-[3px]'
                    : 'opacity-50 hover:opacity-100 hover:border-b-[3px] border-dap-tag-grey cursor-pointer'
                }
              `}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Details
            </button>
          </div>
        </div>

        {/* Details panel - fills the area from top */}
        {detailOpen && activeColIndex !== null && (() => {

          const norm = (s: string) =>
            s.toLowerCase().replace(/[\s_-]+/g, '');

          const getVal = (key: string) => {
            const row = transposedData.find(
              (r) => norm(r.field) === norm(key)
            );

            if (!row) return '';

            const v = row.values[activeColIndex];

            return v != null && String(v).trim() !== ''
              ? String(v)
              : '';
          };

          const titleVal = String(
            transposedData[0]?.values[activeColIndex] ?? ''
          );

          const descVal = getVal('description');

          const fieldLables = [
            'Description',
            'Type',
            'Source Name',
            'Unit',
            'Reference Flag',
            'Critical Data Element Flag',
            'Special Handling Category',
          ];

          return (
            <div className="flex-1 min-h-0 flex overflow-hidden">

              <div
                className="shrink-0 flex flex-col bg-white border-r pl-2.5 outline-1 outline-gray-50"
                style={{
                  width: '160px',
                  minHeight: '160px',
                }}
              >
                {fieldLables.map((label) => (
                  <div className="px-4 py-2.5 text-grey text-xs leading-4 border-b border-gray-100 text-right truncate select-none">
                    {label}
                  </div>
                ))}
              </div>

              <div className="flex-1 scroll-bar-schema bg-[#F6F6F6] h-[80%]">
                <div className="flex flex-row gap-1">

                  <div className="w-1/3 p-10 py-12.5">
                    <div className="self-stretch h-64 pt-5 justify-start text-black text-sm font-normal">
                      {descVal}
                    </div>
                  </div>

                  <div className="w-1/3 p-10 py-12.5">
                    <div className="inline-flex flex-col justify-start gap-2.5 w-full">

                      <div className="text-base leading-8 font-bold uppercase">
                        Metadata
                      </div>

                      {[
                        'Type',
                        'Source Name',
                        'Reference Flag',
                        'Reference Value',
                        'Critical Data Element Flag',
                        'Special Handling Category',
                        'Business Data Attribute',
                      ].map((lable) => (
                        <React.Fragment key={lable}>

                          <div className="h-4 inline-flex justify-start items-center">
                            <div className="justify-start text-black text-sm font-normal leading-4">
                              {lable}
                            </div>
                          </div>

                          <div className="self-stretch h-9 px-2.5 py-1.5 bg-white rounded-sm shadow-[0px_2px_6px_0px_rgba(0,0,0,0.06)] inline-flex justify-start items-center">
                            <div className="flex-1 justify-start text-black text-base font-semibold leading-4">
                              {getVal(lable)}
                            </div>
                          </div>

                        </React.Fragment>
                      ))}

                    </div>
                  </div>

                  <div className="w-1/3 p-10 py-12.5">
                    &nbsp;
                  </div>

                </div>
              </div>
            </div>
          );
        })()}

        {datasetSchema.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
            No schema data available
          </div>
        )}

  </div>
)}




  </div>
);
}
