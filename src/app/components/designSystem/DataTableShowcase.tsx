import { useMemo, useState } from "react";
import { Filter, UserPlus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DataTable,
  DataTableFilterButton,
} from "@/app/components/ui/data-table";
import { EmptyState } from "@/app/components/ui/empty-state";
import { useNotification } from "@/app/context/notificationContext";
import { LEARNERS } from "@/stubs/learners";
import { learnerColumns } from "./learnerColumns";

export function DataTableShowcase() {
  const { notify } = useNotification();
  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return LEARNERS.filter(
      (learner) =>
        (!activeOnly || learner.status === "active") &&
        (!query ||
          learner.name.toLowerCase().includes(query) ||
          learner.track.toLowerCase().includes(query)),
    );
  }, [search, activeOnly]);

  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-10">
      <DataTable
        title="Learners"
        columns={learnerColumns}
        data={rows}
        selectable
        searchable
        searchPlaceholder="Search learners..."
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        filters={
          <DataTableFilterButton
            label="Active only"
            icon={<Filter className="size-4" />}
            active={activeOnly}
            onClick={() => {
              setActiveOnly((v) => !v);
              setPage(1);
            }}
          />
        }
        exportOptions={[
          {
            label: "CSV",
            description: "Comma-separated values",
            onExport: () => notify("Export started", "info"),
          },
        ]}
        emptyState={
          <EmptyState
            title="No learners found"
            description="Nothing matches your search or filters."
            action={
              <Button
                variant="neutral"
                onClick={() => {
                  setSearch("");
                  setActiveOnly(false);
                }}
              >
                Clear filters
              </Button>
            }
          />
        }
        onRowClick={(row) => notify(`Opened ${row.name}`)}
        pagination={{
          page,
          pageSize,
          total: filtered.length,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
        }}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <DataTable
          title="Default empty state"
          columns={learnerColumns}
          data={[]}
          emptyDescription="Learners appear here once they enroll."
        />
        <DataTable
          title="Custom empty state"
          columns={learnerColumns}
          data={[]}
          emptyState={
            <EmptyState
              icon={UserPlus}
              title="No learners yet"
              description="Invite your first cohort to get started."
              action={<Button>Invite learners</Button>}
            />
          }
        />
      </div>
      <DataTable
        title="Loading state"
        columns={learnerColumns.slice(0, 3)}
        data={[]}
        isLoading
      />
    </div>
  );
}
