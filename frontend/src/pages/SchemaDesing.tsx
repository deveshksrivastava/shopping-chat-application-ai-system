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

  const label = selectedItem?.title ?? selectedItem?.name ?? '';

  useEffect(() => {
    if (!Array.isArray(datasetSchema) || datasetSchema.length === 0) return;
    const transposed = Object.keys(datasetSchema[0]).map((key) => ({
      field: key,
      values: datasetSchema.map((row) => row?.[key] ?? '-'),
    }));
    setTransposedData(transposed);
  }, [datasetSchema]);

  useEffect(() => {
    if (isOpen) handleGetDatasetSchema();
  }, [isOpen]);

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
          ✕XXXXXXX88888
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-100 shrink-0">
        <span className="text-sm font-semibold text-gray-700 uppercase flex-1">{label}</span>
        <button
          onClick={() => setIsTransposed(!isTransposed)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-md hover:bg-gray-50 transition"
        >
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
          </svg>
          {isTransposed ? 'Normal View' : 'Transpose View'}
        </button>
      </div>

      {/* Regular Table View */}
      {!isTransposed && datasetSchema.length > 0 && (
        <div className="flex-1 overflow-auto">
          <table className="min-w-full border-collapse">
            <thead className="sticky top-0 bg-gray-100 z-10">
              <tr>
                {Object.keys(datasetSchema[0]).map((key, colIndex) => (
                  <th
                    key={key}
                    className={`border border-gray-300 px-4 py-2 text-left text-xs font-medium whitespace-nowrap ${
                      colIndex === 0 ? 'bg-white' : ''
                    }`}
                  >
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {datasetSchema.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50 even:bg-gray-50/50">
                  {Object.values(row).map((value: any, colIndex) => {
                    const text = value != null ? String(value) : '-';
                    return (
                      <td
                        key={`${rowIndex}-${colIndex}`}
                        className={`border border-gray-300 px-4 py-2 text-xs whitespace-nowrap ${
                          colIndex === 0 ? 'bg-[#F2F5FF] text-right w-20 font-medium' : ''
                        }`}
                        title={text}
                      >
                        {text.length > 20 ? `${text.slice(0, 20)}...` : text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Transposed Table View */}
      {isTransposed && (
        <div className="flex-1 overflow-auto">
          <table className="min-w-full border-collapse">
            <thead className="sticky top-0 bg-gray-100 z-10">
              <tr>
                <th className="border-0 bg-white px-4 py-2" />
                {transposedData[0]?.values.map((value, index) => (
                  <th key={`header-${index}`} className="border border-gray-300 px-4 py-2 text-xs font-medium whitespace-nowrap">
                    {value ?? '-'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transposedData.map((row, rowIndex) => (
                <tr key={row.field || rowIndex} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 text-xs font-medium whitespace-nowrap bg-[#F2F5FF] text-right w-20">
                    {row.field}
                  </td>
                  {row.values.map((value, valueIndex) => {
                    const text = value != null && value !== '' ? String(value) : '-';
                    return (
                      <td
                        key={`${row.field}-${valueIndex}`}
                        className="border border-gray-300 px-4 py-2 text-xs whitespace-nowrap"
                        title={text}
                      >
                        {text.length > 20 ? `${text.slice(0, 20)}...` : text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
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
