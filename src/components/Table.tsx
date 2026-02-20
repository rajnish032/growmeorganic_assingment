import { useEffect, useRef, useState } from "react";
import { DataTable, type DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
import { fetchArtworks } from "../api/api";
import type { Artwork } from "../types";

const renderValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "N/A";
  return String(value);
};
const Table = () => {
  const [data, setData] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(12);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [remainingToSelect, setRemainingToSelect] = useState<number>(0);
  const [targetSelectCount, setTargetSelectCount] = useState<number | null>(
    null,
  );
  const opRef = useRef<OverlayPanel>(null);
  const [selectCount, setSelectCount] = useState<number | null>(null);
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetchArtworks(page, rows);
      setData(res.data);
      setTotalRecords(res.pagination.total);
      setLoading(false);
    };
    load();
  }, [page, rows]);
  useEffect(() => {
    if (remainingToSelect <= 0) return;

    const newSelected = new Set(selectedIds);
    const toSelectNow = Math.min(remainingToSelect, data.length);

    data.slice(0, toSelectNow).forEach((d) => newSelected.add(d.id));

    setSelectedIds(newSelected);
    setRemainingToSelect((prev) => Math.max(0, prev - toSelectNow));
  }, [data]);
  const selectedRows = data.filter((d) => selectedIds.has(d.id));

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSelected = new Set(selectedIds);
    data.forEach((d) => newSelected.delete(d.id));
    e.value.forEach((d) => newSelected.add(d.id));
    setSelectedIds(newSelected);
    setTargetSelectCount(null);
    setRemainingToSelect(0);
  };

  const onPageChange = (e: DataTablePageEvent) => {
    setPage(e.page! + 1);
    setRows(e.rows!);
  };
  const handleSelectN = () => {
    if (!selectCount || selectCount <= 0) return;
    const newSelected = new Set<number>();
    const countToSelectNow = Math.min(selectCount, data.length);
    data.slice(0, countToSelectNow).forEach((d) => newSelected.add(d.id));
    setSelectedIds(newSelected);
    const remaining = selectCount - countToSelectNow;
    setRemainingToSelect(remaining > 0 ? remaining : 0);
    setTargetSelectCount(selectCount);
    setSelectCount(null);
    opRef.current?.hide();
  };
  const first = (page - 1) * rows + 1;
  const last = Math.min(page * rows, totalRecords);
  const selectedCountToShow =
    targetSelectCount !== null ? targetSelectCount : selectedIds.size;

  return (
    <div className="table-page">
      <div style={{ marginBottom: "8px", fontSize: "14px", color: "#4b5563" }}>
        Selected: {selectedCountToShow} rows
      </div>
      <DataTable
        value={data}
        lazy
        paginator
        paginatorPosition="bottom"
        rows={rows}
        totalRecords={totalRecords}
        first={(page - 1) * rows}
        loading={loading}
        onPage={onPageChange}
        dataKey="id"
        selectionMode="checkbox"
        selection={selectedRows}
        onSelectionChange={onSelectionChange}
        stripedRows
        showGridlines
        className="custom-datatable compact-table full-width-table"
        paginatorLeft={
          <span style={{ fontSize: "14px", color: "#4b5563" }}>
            Showing {first} to {last} of {totalRecords} entries
          </span>
        }
      >
        <Column
          selectionMode="multiple"
          headerStyle={{ width: "70px" }}
          header={
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <i
                className="pi pi-chevron-down"
                style={{ cursor: "pointer" }}
                onClick={(e) => opRef.current?.toggle(e)}
              />
              <OverlayPanel ref={opRef}>
                <div style={{ width: "300px" }}>
                  <div style={{ fontWeight: 600, marginBottom: "6px" }}>
                    Select Multiple Rows
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      marginBottom: "10px",
                      color: "#6b7280",
                    }}
                  >
                    Enter number of rows to select across pages
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                    }}
                  >
                    <InputNumber
                      value={selectCount}
                      onValueChange={(e) => setSelectCount(e.value ?? null)}
                      placeholder="10"
                    />
                    <Button label="Select" onClick={handleSelectN} />
                  </div>
                </div>
              </OverlayPanel>
            </div>
          }
        />

        <Column
          field="title"
          header="TITLE"
          body={(row: Artwork) => renderValue(row.title)}
        />

        <Column
          field="place_of_origin"
          header="PLACE OF ORIGIN"
          body={(row: Artwork) => renderValue(row.place_of_origin)}
        />

        <Column
          field="artist_display"
          header="ARTIST"
          body={(row: Artwork) => renderValue(row.artist_display)}
        />

        <Column
          field="inscriptions"
          header="INSCRIPTIONS"
          body={(row: Artwork) => renderValue(row.inscriptions)}
        />

        <Column
          field="date_start"
          header="START DATE"
          body={(row: Artwork) => renderValue(row.date_start)}
        />

        <Column
          field="date_end"
          header="END DATE"
          body={(row: Artwork) => renderValue(row.date_end)}
        />
      </DataTable>
    </div>
  );
};

export default Table;
