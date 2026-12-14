const MONTHS = "jan fev mar abr mai jun jul ago set out nov dez".split(" ");

export function shortDate(iso: string) {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

const long = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "UTC",
});

export const longDate = (iso: string) => long.format(new Date(iso));

export const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

const dayStart = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export function editedLabel(iso: string, now: Date) {
  const date = new Date(iso);
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  const days = Math.round((dayStart(now) - dayStart(date)) / 86_400_000);

  if (minutes < 1) return "editado agora";
  if (minutes < 60) return `editado há ${minutes} min`;
  if (days === 0) return `editado há ${Math.floor(minutes / 60)} h`;
  if (days === 1) return "editado ontem";

  const day = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear()
    ? `editado ${day}`
    : `editado ${day} ${date.getFullYear()}`;
}
