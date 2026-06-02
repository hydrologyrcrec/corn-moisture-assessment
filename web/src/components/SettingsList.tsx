import { settingsOptions } from "@/constants/AppConstants";
import { SettingsOptionRow } from "./SettingsOptionRow";
export function SettingsList() {
  return (
    <div className="settings-list">
      {settingsOptions.map((option) => (
        <SettingsOptionRow key={option.id} option={option} />
      ))}
    </div>
  );
}
