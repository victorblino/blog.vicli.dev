import { Icon } from "@/components/icon/icon";
import clsx from "clsx";
import styles from "./field.module.css";

type FieldProps = {
  id: string;
  label?: string;
  error?: string | null;
  className?: string;
  children: React.ReactNode;
};

export function Field({
  id,
  label,
  error,
  className,
  children,
}: Readonly<FieldProps>) {
  return (
    <div className={clsx(styles.field, className)}>
      <div className={styles.row}>
        {label && (
          <label className={styles.label} htmlFor={id}>
            {label}
          </label>
        )}
        <div className={clsx(styles.box, error && styles.invalid)}>
          {children}
        </div>
      </div>
      {error && (
        <p className={styles.error} id={`${id}-error`}>
          <Icon name="alert" />
          {error}
        </p>
      )}
    </div>
  );
}
