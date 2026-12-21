import { useId, type ReactNode } from "react";
import {
  useFormContext,
  useWatch,
  type FieldErrors,
  type FieldPath,
  type FieldValues,
  type UseFormRegister,
} from "react-hook-form";
import { Icon } from "../../ui/Icon";
import RhfFieldError from "./RhfFieldError";
import { useImagePreview } from "./useImagePreview";

type RhfImageUploadFieldProps<TFieldValues extends FieldValues> = {
  /** Optional: a stable id for the file input. One is generated if omitted. */
  id?: string;
  label: string;
  /** Short help text, e.g. the recommended size. */
  hint?: ReactNode;
  path: string;
  register: UseFormRegister<TFieldValues>;
  errors?: FieldErrors<TFieldValues>;
  /** URL of the image that is currently saved, if any. */
  previewValue?: unknown;
  previewAlt?: string;
  /** Classes for the wrapper, e.g. "md:col-span-2" inside a field grid. */
  containerClassName?: string;
};

const asUrl = (value: unknown): string | null =>
  typeof value === "string" && value.trim().length > 0 ? value : null;

const selectedFile = (value: unknown): File | null =>
  typeof FileList !== "undefined" && value instanceof FileList && value.length > 0
    ? value[0]
    : null;

/**
 * Image picker with a live preview. Shows the saved image, or the newly chosen
 * file (which is only uploaded when the form is saved), with a way to undo the
 * choice. Must be rendered inside <EditorForm>, which provides the form context.
 */
const RhfImageUploadField = <TFieldValues extends FieldValues>({
  id,
  label,
  hint,
  path,
  register,
  errors,
  previewValue,
  previewAlt = "",
  containerClassName,
}: RhfImageUploadFieldProps<TFieldValues>) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const fieldPath = path as FieldPath<TFieldValues>;

  const { control, resetField } = useFormContext<TFieldValues>();
  // A FileList once a file is chosen; some forms keep the saved URL here too.
  const value: unknown = useWatch({ control, name: fieldPath });

  const newFile = selectedFile(value);
  const newFileUrl = useImagePreview(newFile ? value : null, true);
  const savedUrl = asUrl(value) ?? asUrl(previewValue);
  const shownUrl = newFileUrl ?? savedUrl;

  let statusTitle = "No image yet";
  let statusText = "PNG, JPG, SVG or WebP";
  if (newFile) {
    statusTitle = newFile.name;
    statusText = "New image. It uploads when you save.";
  } else if (savedUrl) {
    statusTitle = "Current image";
    statusText = "Shown on the website now";
  }

  const thumbnail = shownUrl ? (
    <img src={shownUrl} alt={previewAlt} loading="lazy" />
  ) : (
    <Icon name="image" size={22} />
  );

  return (
    <div className={containerClassName}>
      <span id={`${inputId}-label`} className="cms-label">
        {label}
      </span>

      <div className="cms-upload">
        {savedUrl && !newFile ? (
          <a
            href={savedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-upload-thumb"
            title="Open the full image in a new tab"
          >
            {thumbnail}
          </a>
        ) : (
          <div className="cms-upload-thumb">{thumbnail}</div>
        )}

        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-sm font-medium text-cms-text">
            {statusTitle}
          </p>
          <p className="m-0 mt-0.5 text-xs text-cms-text-subtle">
            {statusText}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {/* The native input stays in the DOM (visually hidden) so it is
                still keyboard-focusable and react-hook-form can read it. */}
            <input
              id={inputId}
              type="file"
              accept="image/*"
              className="peer sr-only"
              aria-labelledby={`${inputId}-label`}
              {...register(fieldPath)}
            />
            <label
              htmlFor={inputId}
              className="cms-btn-secondary cms-btn-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cms-primary"
            >
              <Icon name="image" size={14} />
              {shownUrl ? "Replace image" : "Choose image"}
            </label>

            {newFile && (
              <button
                type="button"
                className="cms-btn-ghost cms-btn-sm"
                onClick={() => resetField(fieldPath)}
              >
                <Icon name="undo" size={14} />
                Undo
              </button>
            )}
          </div>
        </div>
      </div>

      {hint && <p className="cms-hint">{hint}</p>}
      <RhfFieldError errors={errors} path={path} />
    </div>
  );
};

export default RhfImageUploadField;
