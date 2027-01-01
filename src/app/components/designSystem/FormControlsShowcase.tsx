import { Checkbox } from "@/app/components/ui/checkbox";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { MarkdownShowcase } from "./MarkdownShowcase";

export function FormControlsShowcase() {
  return (
    <div className="grid max-w-3xl gap-6 md:grid-cols-2">
      <FormField
        id="ds-difficulty"
        label="Difficulty"
        hint="Native select — the platform picker on phones."
      >
        <Select id="ds-difficulty" defaultValue="intermediate">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </Select>
      </FormField>
      <FormField
        id="ds-toolbar-language"
        label="Compact select"
        hint={'size="sm" fits toolbars, such as the editor\'s language picker.'}
      >
        <Select
          id="ds-toolbar-language"
          size="sm"
          defaultValue="python"
          className="w-auto"
        >
          <option value="javascript">JavaScript ES2022</option>
          <option value="python">Python 3.12</option>
        </Select>
      </FormField>
      <FormField id="ds-language" label="Language" error="Pick a language">
        <Select id="ds-language" defaultValue="" aria-invalid>
          <option value="" disabled>
            Choose…
          </option>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
        </Select>
      </FormField>
      <FormField
        id="ds-feedback"
        label="Reviewer feedback"
        optional
        hint="Grows with its content."
      >
        <Textarea id="ds-feedback" placeholder="What went well…" />
      </FormField>
      <div className="flex flex-col gap-4 pt-7">
        <Checkbox
          label="Stop on first failure"
          description="Skip the remaining test cases once one fails."
          defaultChecked
        />
        <Checkbox label="Hidden test case" />
        <Checkbox label="Disabled option" disabled />
      </div>
      <div className="md:col-span-2">
        <MarkdownShowcase />
      </div>
    </div>
  );
}
