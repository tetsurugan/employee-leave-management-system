import styles from "./StatusBadge.module.css";

const labels: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function StatusBadge({ status }: { status: "pending" | "approved" | "rejected" }) {
  const className =
    status === "pending"
      ? styles.pending
      : status === "approved"
        ? styles.approved
        : styles.rejected;
  return (
    <span className={`${styles.badge} ${className}`} title={`Status: ${labels[status]}`}>
      {labels[status]}
    </span>
  );
}
