import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  FormProvider,
  useFormState,
  type FieldErrors,
  type FieldValues,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import { confirm } from "../../../utils/confirm";
import { toast } from "../../../utils/toast";
import { setUnsavedChanges } from "../../../utils/unsavedChanges";
import { CmsSaveBar } from "./CmsSaveBar";

type EditorFormProps<TFieldValues extends FieldValues> = {
  /** Everything returned by `useForm()`. */
  methods: UseFormReturn<TFieldValues>;
  onSubmit: SubmitHandler<TFieldValues>;
  saving: boolean;
  /**
   * Called when a save is stopped by an invalid field, before that field is
   * scrolled to. For editors that keep part of the form hidden: show the part
   * with the error here (inside `flushSync`, so it is on screen in time).
   */
  onInvalid?: (errors: FieldErrors<TFieldValues>) => void;
  /** Hide "Expand all / Collapse all" on pages with a single section. */
  showSectionTools?: boolean;
  /** <EditorSection> elements. */
  children: ReactNode;
};

/** Opens the collapsed sections around the first invalid field and focuses it. */
function revealFirstInvalidField(form: HTMLFormElement | null) {
  requestAnimationFrame(() => {
    const field = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (!field) return;
    for (let node = field.parentElement; node; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
    field.scrollIntoView({ block: "center", behavior: "smooth" });
    field.focus({ preventScroll: true });
  });
}

/**
 * True when any field in react-hook-form's `dirtyFields` tree is marked.
 *
 * The form's own `isDirty` flag is not used: react-hook-form re-derives it by
 * comparing every value with its default, and an untouched file input holds an
 * empty FileList that never equals its `undefined` default. That turned
 * "unsaved changes" back on straight after every save and discard.
 * `dirtyFields` only changes when the person edits a field or a list, and is
 * emptied by `reset()`.
 */
function hasDirtyField(node: unknown): boolean {
  if (node === true) return true;
  if (node && typeof node === "object") {
    return Object.values(node).some(hasDirtyField);
  }
  return false;
}

const ITEM_SELECTOR = "details.cms-item";

/** Which repeater rows are open, in document order. */
const readOpenItems = (form: HTMLFormElement | null): boolean[] =>
  Array.from(
    form?.querySelectorAll<HTMLDetailsElement>(ITEM_SELECTOR) ?? [],
    (item) => item.open,
  );

/** Re-opens the repeater rows that were open before the form was refilled. */
function restoreOpenItems(form: HTMLFormElement | null, openBefore: boolean[]) {
  const items = form?.querySelectorAll<HTMLDetailsElement>(ITEM_SELECTOR);
  // A different number of rows means the list itself changed: leave it alone.
  if (!items || items.length !== openBefore.length) return;
  items.forEach((item, index) => {
    if (openBefore[index]) item.open = true;
  });
}

/**
 * The <form> around a content editor. It provides the form context that
 * RhfImageUploadField needs, the sticky save bar, Ctrl/Cmd+S, and the
 * unsaved-changes guard (tab close here, in-app navigation via AdminLayout).
 */
export function EditorForm<TFieldValues extends FieldValues>({
  methods,
  onSubmit,
  saving,
  onInvalid,
  showSectionTools = true,
  children,
}: EditorFormProps<TFieldValues>) {
  const formRef = useRef<HTMLFormElement>(null);
  const openItemsToRestore = useRef<boolean[] | null>(null);
  const [saveCount, setSaveCount] = useState(0);
  const { dirtyFields } = useFormState({ control: methods.control });
  const isDirty = hasDirtyField(dirtyFields);

  useEffect(() => {
    setUnsavedChanges(isDirty);
    if (!isDirty) return;

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      setUnsavedChanges(false);
    };
  }, [isDirty]);

  useEffect(() => {
    const saveOnShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", saveOnShortcut);
    return () => window.removeEventListener("keydown", saveOnShortcut);
  }, []);

  // Saving refills the form from the server, which remounts every repeater
  // row (collapsed). Re-open the rows that were open, so a save never moves the
  // person away from what they were editing. It is done in an effect because
  // the refilled rows only exist once React has rendered them: `saveCount` is
  // set in the same batch as the refill, so this runs right after that render.
  useEffect(() => {
    const openBefore = openItemsToRestore.current;
    openItemsToRestore.current = null;
    if (openBefore) restoreOpenItems(formRef.current, openBefore);
  }, [saveCount]);

  const handleValid: SubmitHandler<TFieldValues> = async (data, event) => {
    // A second Ctrl+S while the first save is still in flight.
    if (saving) return;
    const openBefore = readOpenItems(formRef.current);
    await onSubmit(data, event);
    openItemsToRestore.current = openBefore;
    setSaveCount((count) => count + 1);
  };

  const handleInvalid = (errors: FieldErrors<TFieldValues>) => {
    toast.error("Some fields need your attention before this can be saved.");
    onInvalid?.(errors);
    revealFirstInvalidField(formRef.current);
  };

  const handleDiscard = async () => {
    const discard = await confirm({
      title: "Discard unsaved changes?",
      message: "The page goes back to the last saved version.",
      confirmLabel: "Discard changes",
      cancelLabel: "Keep editing",
      tone: "danger",
    });
    if (discard) methods.reset();
  };

  const setAllSections = (open: boolean) => {
    formRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[data-editor-section]")
      .forEach((section) => {
        section.open = open;
      });
  };

  return (
    <FormProvider {...methods}>
      <form
        ref={formRef}
        // Built inside the event handler, not during render: both callbacks
        // read `formRef`, which must not be touched while rendering.
        onSubmit={(event) =>
          void methods.handleSubmit(handleValid, handleInvalid)(event)
        }
        noValidate
      >
        {showSectionTools && (
          <div className="mb-2 flex justify-end gap-1">
            <button
              type="button"
              className="cms-btn-ghost cms-btn-sm"
              onClick={() => setAllSections(true)}
            >
              Expand all
            </button>
            <button
              type="button"
              className="cms-btn-ghost cms-btn-sm"
              onClick={() => setAllSections(false)}
            >
              Collapse all
            </button>
          </div>
        )}

        <div className="space-y-3">{children}</div>

        <CmsSaveBar saving={saving} dirty={isDirty} onDiscard={handleDiscard} />
      </form>
    </FormProvider>
  );
}
