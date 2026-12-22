export interface WatchScoreEvent {
  type: 'POINT_A' | 'POINT_B' | 'UNDO';
  source: 'wearos' | 'apple_watch' | 'simulator';
  timestamp: number;
}

class WatchCompanionBridge {
  private listeners = new Set<(ev: WatchScoreEvent) => void>();
  private connectedDevice: string | null = null;

  connect(deviceName = 'Wear OS Companion'): boolean {
    this.connectedDevice = deviceName;
    return true;
  }

  disconnect(): void {
    this.connectedDevice = null;
  }

  getConnectedDevice(): string | null {
    return this.connectedDevice;
  }

  subscribe(cb: (ev: WatchScoreEvent) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  emitWristTap(type: WatchScoreEvent['type'], source: WatchScoreEvent['source'] = 'simulator'): void {
    const ev: WatchScoreEvent = { type, source, timestamp: Date.now() };
    this.listeners.forEach((cb) => cb(ev));
  }
}

export const watchCompanion = new WatchCompanionBridge();
