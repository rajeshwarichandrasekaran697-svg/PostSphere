import "./TypingIndicator.css";
function TypingIndicator({ names }) {
  if (!names || !names.length) return null;

  const label =
    names.length === 1
      ? `${names[0]} is typing...`
      : names.length === 2
        ? `${names.join(" and ")} are typing...`
        : `${names.length} people are typing...`;

  return (
    <div className="typing-indicator">
      <span className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </span>
      {label}
    </div>
  );
}

export default TypingIndicator;
