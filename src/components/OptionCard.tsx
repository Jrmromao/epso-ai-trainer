// One answer option in the style of the real EPSO test screen: a full-width
// rounded box with a radio circle and the letter, e.g. "( ) B)  12 830 610".
// `state` colours the card after an answer is revealed.

export type OptionState = "idle" | "selected" | "correct" | "wrong";

export default function OptionCard({
  letter,
  label,
  state = "idle",
  disabled = false,
  onClick,
}: {
  letter: string;
  label: string;
  state?: OptionState;
  disabled?: boolean;
  onClick: () => void;
}) {
  const frame =
    state === "correct"
      ? "border-green-600 bg-green-50"
      : state === "wrong"
        ? "border-red-600 bg-red-50"
        : state === "selected"
          ? "border-neutral-900 bg-neutral-50"
          : "border-neutral-800 bg-white hover:bg-neutral-50";
  const dot =
    state === "correct"
      ? "border-green-600 bg-green-600"
      : state === "wrong"
        ? "border-red-600 bg-red-600"
        : state === "selected"
          ? "border-neutral-900 bg-neutral-900"
          : "border-neutral-700 bg-white";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={state === "selected"}
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left text-base transition ${frame}`}
    >
      <span className={`h-5 w-5 shrink-0 rounded-full border-2 ${dot}`} aria-hidden="true" />
      <span className="font-semibold">{letter})</span>
      <span>{label}</span>
    </button>
  );
}
