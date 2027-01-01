import type { UseFormRegisterReturn } from "react-hook-form";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { PUBLICATION_STATUSES, publicationStatus } from "@/app/lib/content";

/** Draft, published or archived: whether learners see it in the catalog. */
export function StatusField({
  id,
  registration,
}: {
  id: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <FormField
      id={id}
      label="Status"
      hint="Learners only see published content in the catalog."
    >
      <Select id={id} {...registration}>
        {PUBLICATION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {publicationStatus(status).label}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
