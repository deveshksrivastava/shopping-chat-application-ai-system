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

// Normal view: label column (160px) + data columns filling 66% of the rest
const TABLE_ROW_WIDTH = 'calc(160px + (100% - 160px) * 0.66)';

const sideIconPaths: Record<string, React.ReactNode> = {
  'more-details': <path d="M4 6h16M4 10h16M4 14h10M4 18h7" />,
  'linked-assets': <><path d="M10.5 13.5a4 4 0 005.66 0l2.84-2.84a4 4 0 10-5.66-5.66l-1.42 1.42" /><path d="M13.5 10.5a4 4 0 00-5.66 0l-2.84 2.84a4 4 0 105.66 5.66l1.42-1.42" /></>,
  'ai-assistant': <path d="M12 4l1.8 4.7 4.7 1.8-4.7 1.8L12 17l-1.8-4.7-4.7-1.8 4.7-1.8L12 4z" />,
  'report-issues': <><path d="M12 4l9 16H3l9-16z" /><path d="M12 10v4M12 17h.01" /></>,
  data: <><ellipse cx="12" cy="5.5" rx="7" ry="2.5" /><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13" /><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></>,
  schema: <><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V8l-4-5z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  metadata: <><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V8l-4-5z" /><path d="M14 3v5h5" /></>,
  api: <><circle cx="6" cy="12" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="M7.8 11l8.4-4M7.8 13l8.4 4" /></>,
  lineage: <><path d="M5 5h5v5H5zM14 14h5v5h-5z" /><path d="M10 7.5h7V14" /></>,
  graphs: <><circle cx="12" cy="12" r="8.5" /><path d="M12 12V3.5M12 12l6 6" /></>,
  share: <><path d="M12 15V4M8.5 7.5L12 4l3.5 3.5" /><path d="M5 12v8h14v-8" /></>,
  download: <><path d="M12 4v11M8.5 11.5L12 15l3.5-3.5" /><path d="M5 20h14" /></>,
  discuss: <path d="M4 5h16v11H9l-5 4V5z" />,
  report: <><path d="M12 4l9 16H3l9-16z" /><path d="M12 10v4M12 17h.01" /></>,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.4a2.4 2.4 0 114.1 1.7c-.7.7-1.7 1.1-1.7 2.4" /><path d="M12 17h.01" /></>,
};

function SideIcon({ name }: { name: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {sideIconPaths[name]}
    </svg>
  );
}

type SideRailProps = {
  detailEnabled: boolean;
  detailOpen: boolean;
  onToggleDetail: () => void;
};

function SideRail({ detailEnabled, detailOpen, onToggleDetail }: SideRailProps) {
  return (
    <div className="shrink-0 flex bg-white">

        {/* Column 1: contextual actions — top-aligned with the OPEN button */}
        <div className="flex flex-col items-center gap-7 pt-2" style={{ width: '88px' }}>
            <button
                disabled={!detailEnabled}
                onClick={onToggleDetail}
                className={`flex flex-col items-center gap-1.5 text-[11px] font-medium transition-colors ${
                    detailEnabled
                        ? detailOpen
                            ? 'text-blue-600 cursor-pointer'
                            : 'text-gray-500 hover:text-gray-900 cursor-pointer'
                        : 'text-gray-300 cursor-not-allowed'
                }`}
                style={{ background: 'none', border: 'none' }}
            >
                <SideIcon name="more-details" />
                <span className="leading-tight text-center">More<br />Details</span>
            </button>
            {([['linked-assets', 'Linked', 'Assets'], ['ai-assistant', 'AI', 'Assistant'], ['report-issues', 'Report', 'Issues']] as const).map(([icon, line1, line2]) => (
                <button
                    key={icon}
                    className="flex flex-col items-center gap-1.5 text-[11px] font-medium text-gray-500 hover:text-gray-900"
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                    <SideIcon name={icon} />
                    <span className="leading-tight text-center">{line1}<br />{line2}</span>
                </button>
            ))}
        </div>

        {/* Column 2: OPEN + navigation */}
        <div className="flex flex-col items-center pt-2 px-3" style={{ width: '120px' }}>
            <button
                className="w-full py-2 text-xs font-semibold tracking-wider text-white"
                style={{ background: '#1F2A56', border: 'none', cursor: 'pointer' }}
            >
                OPEN
            </button>
            <div className="flex flex-col items-center gap-6 pt-8 w-full">
                {([['data', 'Data'], ['schema', 'Schema'], ['metadata', 'Metadata'], ['api', 'API'], ['lineage', 'Lineage'], ['graphs', 'Graphs']] as const).map(([icon, label]) => (
                    <button
                        key={icon}
                        className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
                            label === 'Schema' ? 'text-black' : 'text-gray-500 hover:text-gray-900'
                        }`}
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                        <SideIcon name={icon} />
                        <span className={label === 'Schema' ? 'border-b-2 border-gray-800 pb-0.5 font-semibold' : ''}>{label}</span>
                    </button>
                ))}
            </div>
            <div className="w-full border-t border-gray-300 my-6" />
            <div className="flex flex-col items-center gap-6 w-full">
                {([['share', 'Share'], ['download', 'Download'], ['discuss', 'Discuss'], ['report', 'Report']] as const).map(([icon, label]) => (
                    <button
                        key={icon}
                        className="flex flex-col items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-gray-900"
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                        <SideIcon name={icon} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
            <div className="w-full border-t border-gray-300 my-6" />
            <button
                className="flex flex-col items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-gray-900"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
                <SideIcon name="help" />
                <span>Help</span>
            </button>
        </div>
    </div>
  );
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

  // Normal view: the table occupies 66% of the card beyond the 160px label
  // column (34% stays free); within that, columns split 70% / 15% / 15%.
  // Cell percentages resolve against the row, which is sized to TABLE_ROW_WIDTH.
  const getColumnWidth = (key: string): string | null => {
    const norm = key.toLowerCase().replace(/[\s_]+/g, '_');
    if (norm === 'description') return 'calc((100% - 160px) * 0.70)';
    if (norm === 'type') return 'calc((100% - 160px) * 0.15)';
    if (norm === 'source_name') return 'calc((100% - 160px) * 0.15)';
    return null;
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

              {/* Toolbar - always visible, outside scroll; right edge aligns with the table card */}
              <div className="shrink-0 flex items-center pl-6 pr-[240px] bg-white">
                  <div style={{ width: '160px', minWidth: '160px' }} />

                  <div className="flex flex-1 items-center justify-between border-t border-l border-r border-gray-300 px-3 py-2">
                      <button
                          onClick={onClose}
                          className="flex items-center gap-1.5 py-1 text-xs"
                      >
                          <FileIconHorizontalSchema p_color="black" width={18} height={18} />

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
                                                          // 'Reference Flag',
                                                          // 'Reference Value',
                                                          // 'Critical Data Element Flag',
                                                          // 'Special Handling Category',
                                                          // 'Business Data Attribute',
                                                          // 'Data Quality',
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

                        {/* Card wrapper — closes the table (right + bottom border) around the empty space */}
                        <div className="min-w-fit border-r border-b border-gray-300">

                          {/* Sticky full-width header row */}
                          <div
                              className="sticky top-0 z-20 flex bg-white"
                              style={{ boxShadow: 'inset 0 -1px 0 #d1d5db' }}
                          >
                            {/* Cell group sized like the data rows so percentages match */}
                            <div className="flex shrink-0" style={{ width: TABLE_ROW_WIDTH }}>
                              <div
                                  className="sticky left-0 z-10 shrink-0 h-12 bg-white border-r border-r-gray-300"
                                  style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}
                              />
                              {dataColumnKeys.map((key) => {
                             
                                  const fixedWidth = getColumnWidth(key);
                                     console.log('key:', key, 'fixedWidth:', fixedWidth);
                                  return (
                                  <div
                                      key={key}
                                      className={`border-t border-r border-gray-300 text-left font-normal bg-[#F9F9F9] flex items-center ${
                                          fixedWidth ? 'shrink-0' : 'flex-1 min-w-0'
                                      }`}
                                      style={fixedWidth ? { width: fixedWidth, minWidth: fixedWidth, maxWidth: fixedWidth } : undefined}
                                  >
                                      <span className="px-4 py-2.5 whitespace-nowrap leading-tight overflow-hidden text-ellipsis flex-1 min-w-0">
                                          {key}
                                      </span>
                                      {/* <div data-property-1="Active" className="inline-flex items-center justify-start gap-2.5 self-stretch px-0.75">
                                          <div className="flex items-center justify-start gap-2.5 self-stretch rounded-[3px] outline-1 outline-[#c7c7c7]" />
                                      </div> */}
                                  </div>
                                  );
                              })}
                            </div>
                          </div>

                          {/* Full-width data rows — single ring spans label + data cells */}
                          {datasetSchema.map((row, rowIndex) => {
                              const nameVal = row[rowLabelKey] != null ? String(row[rowLabelKey]) : '-';
                              const isSelected  = activeRowKey === String(rowIndex);
                              const hasSelection = activeRowKey !== null;
                              const isLastRow = rowIndex === datasetSchema.length - 1;
                              return (
                                  <div
                                      key={rowIndex}
                                      className={`flex shrink-0 cursor-pointer relative ${
                                          isSelected
                                              ? 'ring-1 ring-gray-400 border-b border-b-gray-400 z-10'
                                              : isLastRow ? '' : 'border-b border-b-gray-300'
                                      }`}
                                      style={{ width: TABLE_ROW_WIDTH }}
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
                                      {dataColumnKeys.map((key) => {
                                          const rawText = row[key] != null ? String(row[key]) : '-';
                                          const text = formatCellValue(key, rawText);
                                          const fixedWidth = getColumnWidth(key);
                                          return (
                                              <div
                                                  key={key}
                                                  title={text}
                                                  className={`text-xs flex items-center border-r border-gray-300 ${
                                                      fixedWidth ? 'shrink-0' : 'flex-1 min-w-0'
                                                  } ${isSelected ? 'bg-white' : ''}`}
                                                  style={fixedWidth ? { width: fixedWidth, minWidth: fixedWidth, maxWidth: fixedWidth } : undefined}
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

                      </div>
                  )}

                  {/* RIGHT: contextual + navigation columns — fixed, never scroll away */}
                  <SideRail
                      detailEnabled={activeRowKey !== null}
                      detailOpen={detailOpen}
                      onToggleDetail={() => setDetailOpen(prev => !prev)}
                  />

              </div>
          </div>
      )}


      {/* Transposed Table View */}
{/* Transposed Table View */}
{isTransposed && (
  <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8">

    {/* Toolbar - Transpose button; right edge aligns with the table card */}
    <div className="shrink-0 flex items-center pl-6 pr-[240px] bg-white">
      <div style={{ width: '160px', minWidth: '160px' }} />

      <div className="flex flex-1 items-center justify-between border-t border-l border-r bg-[#F9F9F9] border-gray-300 px-3 py-2">

        <div
          // onClick={onClose}
          className="flex items-center gap-1.5 py-1 text-xs"
        >
          <FileIconHorizontalSchema p_color="black" width={18} height={18} />

          <span className="text-back text-base font-semibold uppercase">
            {selectedDatasetItem?.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {detailOpen && (
            <button
              onClick={() => setDetailOpen(false)}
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
    <div className="flex-1 min-h-0 flex overflow-hidden pr-8">

      {/* Table area + detail panel stack; the side rail sits to their right */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden pl-6">
        <div className={`flex overflow-hidden ${detailOpen && activeColIndex !== null ? 'shrink-0' : 'flex-1'}`}>

          {/* Fixed label column */}
          <div className="shrink-0 flex flex-col mt-[42px] border-t border-t-gray-200" style={{ width: '160px', minWidth: '160px', maxWidth: '160px' }}>
            {/* <div className="px-4 py-2.5 leading-tight bg-white border-r border-gray-300 shrink-0 opacity-0 select-none">
              { ' ' }
            </div> */}

            {/* lable cell is hidden when details panel is open */}
            {!(detailOpen && activeColIndex !== null) && transposedData.map((row, rowIndex) =>
              rowIndex === 0 ? null : (
                <div
                  className={`border-b border-gray-200 border-r bg-white border-r-gray-200 border-l border-l-gray-200 px-4 py-2.5 text-xs font-normal truncate shrink-0 text-right
                    ${activeColIndex !== null ? 'text-gray-300' : ''}`}
                  title={formatFieldName(row.field)}
                >
                  {formatFieldName(row.field)}
                </div>
              )
            )}
          </div>

          {/* Scrollable data columns — closed card: right/bottom border at the visible edge */}
          <div className="flex-1 min-w-0 self-start max-h-full scroll-bar-schema border-r border-b border-gray-300">
            <div className="inline-flex flex-col min-w-max">

              {/* Header row */}
              <div className="sticky top-0 z-10 flex bg-gray-50" style={{ boxShadow: 'inset-0 0 -1px #d1d5bd' }}>
              {transposedData[0]?.values.map((value, index) => {
                  const isColSelected = index === activeColIndex;
                  const isLeftNeighbor = index === (activeColIndex ?? -1) - 1;

                  const isLast = index === transposedData[0]?.values.length - 1;
                  const isSelected = activeColIndex === index;
                  const isPrevToSelected = activeColIndex === index + 1;

                  const showSeparator = !isLast && !isSelected && !isPrevToSelected;

                  return (
                    <div
                      key={index}
                      className={`shrink-0 bg-[#EAEEFF] cursor-pointer overflow-hidden hover:border-b hover:border-b-grey hover:border-l hover:border-r hover:border-gray-300 hover:border-l-grey hover:border-r-grey hover:border-t-grey
                        ${isColSelected ? 'border-t border-b border-gray-300' : ''}
                        ${isLeftNeighbor ? 'border-r border-gray-300' : ''}
                      `}
                      style={{
                        width: '240px',
                        minWidth: '240px',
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
                      <div key={index} className={`flex min-w-0 flex-1 items-center text-left font-normal
                        ${showSeparator
                          ? 'border-r border-mld-grey h-[28px] relative top-[6px]'
                          : ''
                        }`}
                        style={{ width: '240px', minWidth: '240px', maxWidth: '240px' }} title={String(value ?? '-')}
                      >
                        <span className="block min-w-0 flex-1 overflow-hidden px-4 py-2.5 leading-tight text-ellipsis whitespace-nowrap cursor-pointer">
                          {value}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Data Row */}
              {!detailOpen &&
                transposedData.map((row, rowIndex) =>
                  rowIndex === 0 ? null : (
           <div key={row.field || rowIndex} className="flex">
          {row.values.map((value, valueIndex) => {
            const rawText = value !== '' ? String(value) : '-';
            const text = formatCellValue(row.field, rawText)
            const isColSelected = activeColIndex === valueIndex;
            const isLastBodyRow = rowIndex === transposedData.length - 1;

            return (
              <div
                key={`${row.field}-${valueIndex}`}
                title={text}
                onClick={() => setActiveColIndex(activeColIndex === valueIndex ? null : valueIndex)}
                className={`px-4 py-2.5 ${isColSelected ? 'relative' : ''} text-xs whitespace-nowrap overflow-hidden shrink-0 select-none ${isColSelected
                  ? 'bg-e4-blue border-l-[#818181] border-r-[#818181] border-l border-r border-hidden'
                  : 'bg-e4-blue border-l-[#818181]'
                } ${isLastBodyRow
                  ? 'border-b border-gray-300 last:border-r-0'
                  : ''
                } ${activeColIndex !== null ? 'text-gray-300' : ''}
                `}
                style={{ width: '240px', minWidth: '240px', maxWidth: '240px', borderRightWidth: row.values.length - 1 === valueIndex ? 'thin' : 'none' }}
              >
                {((
                  valueIndex === row.values.length - 1 ||
                  activeColIndex === valueIndex ||
                  activeColIndex === valueIndex + 1
                ) &&
                  <div className="absolute right-0 ot-[4px] h-[75%] w-px bg-mld-grey -translate-y-1/2"></div>
                )}

                <span className="py-2.5 truncate flex-1 min-w-0">
                  {text.length > 30 ? `${text.slice(0, 30)}...` : text}
                  {/* {text} */}
                </span>
              </div>
            )
          })}
        </div>
                  )
                )}
            </div>
          </div>
        </div>
      </div>


    {/* ---------------------------------------------------------------- */}
    {/* Model Details - fills the area from top */}
    {detailOpen && activeColIndex !== null && (() => {

      const norm = (s: string) => s.toLowerCase().replace(/[\s_]+/g, '_')
      const getVal = (key: string) => {
        const row = transposedData.find(r => norm(r.field) === norm(key));
        if (!row) return ''
        const v = row.values[activeColIndex];
        return v !== null && String(v).trim() !== '' ? String(v) : ''
      }

      const titleVal = String(transposedData[0]?.values[activeColIndex] ?? '')
      const descVal = getVal('description')

      const fieldLables = [
        'Description',
        'Type',
        'Source Name',
        // 'Unit',
        // 'Reference Flag',
        // 'Critical Data Element Flag',
        // 'Special Handling Category'
      ]

      return (
        <div className="flex-1 min-h-0 flex overflow-hidden">
          <div
            className="shrink-0 flex flex-col bg-white border-r pl-2.5 outline outline-1 outline-gray-50"
            style={{ width: '160px', minHeight: '160px' }}
          >
            {fieldLables.map((label) => (
              <div
                className="px-4 py-2.5 text-grey text-xs leading-4 border-b border-gray-100 text-right truncate select-none"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="flex-1 scroll-bar-schema bg-[#F6F6F6] h-[80%]">
            <div className="flex flex-row gap-1">
              <div className="w-1/3 p-10 py-12.5">
                <div className="self-stretch justify-start text-black text-3xl font-bold uppercase leading-8 break-words break-all">{titleVal}</div>
                {/* <div className="pt-5 text-sm font-normal">{descVal}</div> */}
                <div className="self-stretch h-64 pt-5 justify-start text-black text-sm font-normal break-words break-all">{descVal}</div>
              </div>
              <div className="w-1/3 p-10 py-12.5">
                <div className="inline-flex flex-col justify-start gap-2.5 w-full">
                  <div className="text-base leading-8 font-bold uppercase">Metadata</div>
                  {
                    [
                      'Type',
                      'Source Name',
                      'Unit',
                      // 'Reference Flag',
                      // 'Reference Value',
                      // 'Critical Data Element Flag',
                      // 'Special Handling Category',
                      // 'Business Data Attribute',
                    ].map((lable) => (
                      <React.Fragment key={lable}>
                        <div className="h-4 inline-flex justify-start items-center">
                          <div className="justify-start text-black text-sm font-normal leading-4">{lable}</div>
                        </div>

                        <div className="self-stretch min-h-9 px-2.5 py-1.5 bg-white rounded-sm shadow-[0px_2px_6px_0px_rgba(0,0,0,0.06)] inline-flex justify-start items-center gap-2.5">
                          <div className="flex-1 justify-start text-black text-base font-semibold leading-4 break-words break-all">{getVal(lable).length ? getVal(lable) : '-'}</div>
                        </div>
                      </React.Fragment>
                    ))
                  }
                </div>
              </div>
              <div className="w-1/3 p-10 py-12.5">
                &nbsp;
              </div>
            </div>
          </div>
        </div>
      )
    })()}

      </div>

      {/* RIGHT: contextual + navigation columns — same as normal view */}
      <SideRail
          detailEnabled={activeColIndex !== null}
          detailOpen={detailOpen}
          onToggleDetail={() => setDetailOpen(pre => !pre)}
      />
    </div>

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
