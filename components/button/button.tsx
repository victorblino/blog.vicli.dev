import clsx from "clsx";
import Link from "next/link";
import styles from "./button.module.css";

type Variant = "default" | "primary" | "invisible" | "danger";

type Style = { variant?: Variant; iconOnly?: boolean; className?: string };

const buttonClass = ({ variant = "default", iconOnly, className }: Style) =>
  clsx(styles.button, styles[variant], iconOnly && styles.iconOnly, className);

type ButtonProps = React.ComponentProps<"button"> & Style & { busy?: boolean };

export function Button({
  variant,
  iconOnly,
  className,
  busy,
  disabled,
  children,
  ...props
}: Readonly<ButtonProps>) {
  return (
    <button
      type="button"
      className={buttonClass({ variant, iconOnly, className })}
      disabled={disabled || busy}
      {...props}
    >
      {busy && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}

type ButtonLinkProps = React.ComponentProps<typeof Link> & Style;

export function ButtonLink({
  variant,
  iconOnly,
  className,
  ...props
}: Readonly<ButtonLinkProps>) {
  return (
    <Link
      className={buttonClass({ variant, iconOnly, className })}
      {...props}
    />
  );
}
