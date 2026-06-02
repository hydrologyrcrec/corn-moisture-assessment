import Link from "next/link";
import type { SettingsOption } from "@/src/types/settings";
export function SettingsOptionRow({ option }: { option: SettingsOption }) {
  return (
    <Link className="settings-row" href={option.navigateTo}>
      {option.label}
    </Link>
  );
}
