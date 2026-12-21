import Icon from "./Icon";

const icons = { error: "error", success: "check", info: "info" };

// A coloured message box. type is "error" (red), "success" (green) or "info" (amber).
export default function Message({ type, children }) {
  return (
    <p className={`message message-${type}`} role={type === "error" ? "alert" : "status"}>
      <Icon name={icons[type]} />
      <span>{children}</span>
    </p>
  );
}
