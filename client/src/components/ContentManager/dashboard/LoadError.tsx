import { Icon } from "../../ui/Icon";

interface Props {
  message: string;
  onRetry: () => void;
}

/** Inline "that didn't load" notice with a retry button, for dashboard cards. */
export default function LoadError({ message, onRetry }: Props) {
  return (
    <div className="cms-alert cms-alert-error items-center" role="alert">
      <Icon name="alert" size={18} className="shrink-0" />
      <p className="m-0 flex-1">{message}</p>
      <button
        type="button"
        className="cms-btn-secondary cms-btn-sm"
        onClick={onRetry}
      >
        <Icon name="refresh" size={14} />
        Try again
      </button>
    </div>
  );
}
