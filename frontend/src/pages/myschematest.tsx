export default function DatasetSchemaModal({
  isOpen,
  onClose,
}: DatasetSchemaModalProps) {
  return (
    <div>
      {/* Table + details button strip */}
      <div className="flex-1 min-h-0 flex overflow-hidden pr-8 pl-6">

        {/* Scrollable table area */}
        <div
          data-testid="table-container"
          className="flex flex-1 min-w-0 overflow-hidden"
        >
          {/* Left side row labels */}
          <div
            id="rowHeader"
            className="shrink-0 min-w-0 min-h-0 scroll-bar-schema"
          >
            {datasetSchema.map((row, rowIndex) => {
              const nameVal = row[rowLabelKey]
                ? String(row[rowLabelKey])
                : "-";

              const isSelected = activeRowKey === String(rowIndex);
              const hasSelection = activeRowKey !== null;

              return (
                <div
                  key={rowIndex}
                  id="rowHeaderSelect"
                  className={`flex justify-end sticky left-0 z-10 px-5 py-1.5 items-center 
                    min-h-0 w-[160px] overflow-hidden text-right cursor-pointer 
                    font-normal text-xs border-t border-r border-gray-300 text-wrap break-all
                    ${
                      hasSelection && !isSelected
                        ? "opacity-50"
                        : "bg-[#EAEFFF] opacity-100"
                    }`}
                  title={nameVal}
                  onClick={() => {
                    if (isSelected) {
                      setActiveRowKey(null);
                      setDetailOpen(false);
                    } else {
                      setActiveRowKey(String(rowIndex));
                      setSelectedActiveRowName(nameVal);
                    }
                  }}
                >
                  {nameVal}
                </div>
              );
            })}
          </div>

          {/* Main table columns */}
          <div className="flex-1 min-w-0 overflow-auto">
            {/* Header row */}
            <div className="sticky top-0 z-20 flex bg-white shadow-[inset_0_-1px_0_#d1d5db]">
              <div
                className="sticky left-0 z-10 shrink-0 border-r border-gray-300 bg-white"
                style={{ width: "160px", minWidth: "160px", maxWidth: "160px" }}
              />

              {dataColumnKeys.map((key, i) => (
                <div
                  key={key}
                  className={`min-w-0 flex flex-1 items-center border-t border-b bg-light-grey ${
                    i < dataColumnKeys.length - 1 ? "border-r" : ""
                  }`}
                >
                  <span className="min-w-0 flex-1 overflow-hidden px-4 py-2.5 leading-tight text-wrap">
                    {key}
                  </span>
                </div>
              ))}
            </div>

            {/* Body rows */}
            {datasetSchema.map((row, rowIndex) => {
              const nameVal = row[rowLabelKey]
                ? String(row[rowLabelKey])
                : "-";

              const isSelected = activeRowKey === String(rowIndex);
              const hasSelection = activeRowKey !== null;

              return (
                <div key={rowIndex} className="flex cursor-pointer relative">
                  {/* Sticky row label */}
                  <div
                    className={`flex justify-end sticky left-0 z-10 px-5 py-1.5 items-center 
                      min-h-0 w-[160px] overflow-hidden text-right cursor-pointer 
                      font-normal text-xs border-t border-r border-gray-300 text-wrap break-all
                      ${
                        hasSelection && !isSelected
                          ? "opacity-50"
                          : "bg-[#EAEFFF] opacity-100"
                      }`}
                    title={nameVal}
                    onClick={() => {
                      if (isSelected) {
                        setActiveRowKey(null);
                        setDetailOpen(false);
                      } else {
                        setActiveRowKey(String(rowIndex));
                        setSelectedActiveRowName(nameVal);
                      }
                    }}
                  >
                    {nameVal}
                  </div>

                  {/* Data cells */}
                  {dataColumnKeys.map((key, i) => {
                    const rawText = row[key] ? String(row[key]) : "-";
                    const text = formatCellValue(key, rawText);

                    return (
                      <div
                        key={key}
                        title={text}
                        className={`text-xs flex-1 border-t px-4 py-1 truncate min-w-0 flex relative items-center ${
                          i < dataColumnKeys.length - 1
                            ? "border-r border-id-grey"
                            : ""
                        } ${isSelected ? "bg-white" : ""}`}
                      >
                        <span
                          className={`px-4 py-1 truncate flex-1 min-w-0 ${
                            hasSelection && !isSelected ? "text-grey" : ""
                          }`}
                        >
                          {text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Details button */}
          <div className="flex w-16 shrink-0 flex-col items-center px-5 bg-white">

            <button
              disabled={activeRowKey === null}
              onClick={() =>
                setDetailOpen((prev) => !prev)
              }
              className={`
                flex flex-col
                items-center
                gap-1.5
                py-2
                px-1
                text-[11px]
                font-medium
                text-black
              `}
            >
              <SchemaDetailsIcon />

              More Details

            </button>

          </div>
      </div>

      {/* Details panel */}
      {detailOpen && activeRowKey !== null && (
        <div className="flex flex-col overflow-auto px-6 pt-4">
          {(() => {
            const row = datasetSchema[parseInt(activeRowKey)];
            const nameVal = String(row[rowLabelKey] ?? "");

            const getField = (label: string) => {
              const norm = (s: string) =>
                s.toLowerCase().replace(/[\s_]+/g, "");

              const key = Object.keys(row).find(
                (k) => norm(k) === norm(label)
              );

              return key ? String(row[key] ?? "") : "";
            };

            const descVal =
              getField("description") ||
              (dataColumnKeys[0]
                ? String(row[dataColumnKeys[0]] ?? "")
                : "");

            return (
              <div className="bg-[#F6F6F6] min-h-full">
                <div className="flex flex-col gap-12">
                  <div className="flex flex-1 flex-col w-1/3 p-5 gap-5">
                    <div className="justify-start text-black text-3xl font-bold uppercase leading-8 break-all">
                      {nameVal}
                    </div>

                    <div className="text-black text-sm font-normal">
                      {descVal}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col w-1/3 p-5 gap-3">
                    <div className="inline-flex flex-col justify-start gap-2.5">
                      {["Type", "Source Name", "SQL"].map((label) => (
                        <React.Fragment key={label}>
                          <div>{label}</div>
                          <div className="bg-white px-2.5 py-1.5 min-h-8 text-base font-semibold break-words break-all">
                            {getField(label).length > 0
                              ? getField(label)
                              : "-"}
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Transposed table view */}
      {isTransposed && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-8">
          {/* transposed table code here */}
        </div>
      )}
    </div>
  );
}