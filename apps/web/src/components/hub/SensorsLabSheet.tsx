import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { Bluetooth, MapPin, Download } from 'lucide-react';

export interface SensorsLabSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SensorsLabSheet: React.FC<SensorsLabSheetProps> = ({ isOpen, onClose }) => {
  const [hitCount, setHitCount] = useState(0);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [batteryAware, setBatteryAware] = useState(true);
  const [noiseFilter, setNoiseFilter] = useState(true);
  const [esp32Url, setEsp32Url] = useState('http://192.168.1.50/score');
  const [sensorMsg, setSensorMsg] = useState<string | null>(null);

  const connectBluetoothClicker = async () => {
    const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
    if (nav?.bluetooth?.requestDevice) {
      try {
        await nav.bluetooth.requestDevice({ acceptAllDevices: true });
        setSensorMsg('Bluetooth sensor paired!');
      } catch {
        setSensorMsg('Bluetooth pairing cancelled or unavailable — simulated mode active.');
      }
    } else {
      setSensorMsg('Web Bluetooth unavailable in this browser — using simulated clicker.');
    }
  };

  const detectCourtGps = () => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setSensorMsg(`Court located (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`),
        () => setSensorMsg('Location permission denied — enter court manually.')
      );
    } else {
      setSensorMsg('Geolocation not supported.');
    }
  };

  const exportSensorLogs = () => {
    const payload = JSON.stringify({ hitCount, heartRate, batteryAware, noiseFilter, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rallypoint-sensor-logs.json';
    a.click();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Sensors, Wearables & IoT (Experimental)">
      <div className="space-y-3.5 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="sensors-lab-sheet">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            Hardware &amp; Sensor Bridge (Experimental)
          </span>
          <Badge variant="warning" size="sm">Graceful Fallback</Badge>
        </div>

        {sensorMsg && (
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">
            {sensorMsg}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
            <span className="text-[10px] uppercase text-neutral-400 font-bold">Acoustic Hits &amp; Shuttles</span>
            <p className="text-xl font-black font-mono text-emerald-500">{hitCount}</p>
            <p className="text-[10px] text-neutral-400">Est. Shuttles: {Math.max(1, Math.ceil(hitCount / 120))}</p>
            <Button size="sm" variant="secondary" onClick={() => setHitCount((c) => c + 12)}>
              Simulate Rally
            </Button>
          </div>
          <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
            <span className="text-[10px] uppercase text-neutral-400 font-bold">Heart Rate &amp; kcal</span>
            <p className="text-xl font-black font-mono text-rose-500">{heartRate ? `${heartRate} bpm` : '—'}</p>
            <p className="text-[10px] text-neutral-400">Est. Burn: {heartRate ? `${Math.round(heartRate * 2.1)} kcal` : 'Connect HR'}</p>
            <Button size="sm" variant="secondary" onClick={() => setHeartRate(142)}>
              Sample HR
            </Button>
          </div>
        </div>

        <div className="space-y-2 p-3 rounded-2xl bg-black/5 dark:bg-white/5">
          <label className="flex justify-between items-center">
            <span>Ambient Hall Noise Filtering</span>
            <input type="checkbox" checked={noiseFilter} onChange={(e) => setNoiseFilter(e.target.checked)} className="accent-emerald-500" />
          </label>
          <label className="flex justify-between items-center">
            <span>Battery-Aware Sensor Mode</span>
            <input type="checkbox" checked={batteryAware} onChange={(e) => setBatteryAware(e.target.checked)} className="accent-emerald-500" />
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] text-neutral-400">IoT ESP32 LED Scoreboard Endpoint</span>
            <input
              type="text"
              value={esp32Url}
              onChange={(e) => setEsp32Url(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1C1C1E] font-mono"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" variant="secondary" onClick={connectBluetoothClicker} leadingIcon={<Bluetooth className="w-3.5 h-3.5" />}>
            Pair BLE
          </Button>
          <Button size="sm" variant="secondary" onClick={detectCourtGps} leadingIcon={<MapPin className="w-3.5 h-3.5" />}>
            GPS Court
          </Button>
          <Button size="sm" variant="secondary" onClick={exportSensorLogs} leadingIcon={<Download className="w-3.5 h-3.5" />}>
            Export
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
};
