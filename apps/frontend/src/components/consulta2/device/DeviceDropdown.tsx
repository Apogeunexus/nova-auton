'use client';

interface DeviceOption {
  deviceId: string;
  label: string;
}

interface DeviceDropdownProps {
  label: string;
  devices: DeviceOption[];
  value: string | null;
  onChange: (deviceId: string) => void;
}

export function DeviceDropdown({ label, devices, value, onChange }: DeviceDropdownProps) {
  return (
    <label className="nc2-field">
      <span className="nc2-field__label">{label}</span>
      <select
        className="nc2-select"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      >
        {devices.length === 0 ? (
          <option value="">Nenhum dispositivo encontrado</option>
        ) : null}
        {devices.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>
            {d.label || 'Dispositivo sem nome'}
          </option>
        ))}
      </select>
    </label>
  );
}
