import React from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useUxAdminStore } from '../../store/uxAdminStore.js';
import { Shield, Lock, Cpu, Globe } from 'lucide-react';

export interface SystemSyncSecuritySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemSyncSecuritySheet: React.FC<SystemSyncSecuritySheetProps> = ({ isOpen, onClose }) => {
  const ua = useUxAdminStore();

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="UX, Sync, Security & Fair Play">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="system-security-sheet">
        {/* Phase 21: UX & Accessibility (401-420) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" /> Accessibility &amp; Personalization
          </span>
          <label className="flex justify-between items-center">
            <span>True-Black AMOLED Theme</span>
            <input type="checkbox" checked={ua.amoledTheme} onChange={(e) => ua.updatePrefs({ amoledTheme: e.target.checked })} className="accent-emerald-500" />
          </label>
          <label className="flex justify-between items-center">
            <span>One-Hand Thumb Mode</span>
            <input type="checkbox" checked={ua.oneHandMode} onChange={(e) => ua.updatePrefs({ oneHandMode: e.target.checked })} className="accent-emerald-500" />
          </label>
          <label className="flex justify-between items-center">
            <span>Wet-Hands Tap Guard</span>
            <input type="checkbox" checked={ua.wetHandsMode} onChange={(e) => ua.updatePrefs({ wetHandsMode: e.target.checked })} className="accent-emerald-500" />
          </label>
          <div className="flex justify-between items-center">
            <span>Colorblind Palette</span>
            <select
              value={ua.colorblindMode}
              onChange={(e) => ua.updatePrefs({ colorblindMode: e.target.value as any })}
              className="px-2 py-1 rounded-lg bg-white dark:bg-[#1C1C1E]"
            >
              <option value="none">Standard</option>
              <option value="deuteranopia">Deuteranopia</option>
              <option value="protanopia">Protanopia</option>
              <option value="tritanopia">Tritanopia</option>
            </select>
          </div>
        </div>

        {/* Phase 22: Offline, Sync & Diagnostics (421-440) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" /> Performance &amp; Sync
          </span>
          <label className="flex justify-between items-center">
            <span>Low-Data Mode</span>
            <input type="checkbox" checked={ua.lowDataMode} onChange={(e) => ua.updatePrefs({ lowDataMode: e.target.checked })} className="accent-emerald-500" />
          </label>
          <label className="flex justify-between items-center">
            <span>Battery Saver Mode</span>
            <input type="checkbox" checked={ua.batterySaverMode} onChange={(e) => ua.updatePrefs({ batterySaverMode: e.target.checked })} className="accent-emerald-500" />
          </label>
          <div className="flex justify-between text-[11px] text-neutral-400 pt-1">
            <span>Offline Delta Sync</span>
            <Badge variant="success" size="sm">Healthy • Encrypted</Badge>
          </div>
        </div>

        {/* Phase 23: Security, Privacy & Fair Play (441-460) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Security &amp; 2FA
          </span>
          <label className="flex justify-between items-center">
            <span>Biometric App Lock</span>
            <input type="checkbox" checked={ua.biometricLock} onChange={(e) => ua.updatePrefs({ biometricLock: e.target.checked })} className="accent-emerald-500" />
          </label>
          <label className="flex justify-between items-center">
            <span>Two-Factor Auth (2FA)</span>
            <input type="checkbox" checked={ua.twoFactorEnabled} onChange={(e) => ua.updatePrefs({ twoFactorEnabled: e.target.checked })} className="accent-emerald-500" />
          </label>
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-emerald-500" /> Fair-Play Pledge</span>
            <Badge variant="success" size="sm">{ua.fairPlayPledged ? 'Signed' : 'Pending'}</Badge>
          </div>
          <div className="pt-1 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-neutral-400">Recovery Codes</span>
              <Button size="sm" variant="secondary" onClick={ua.generateRecoveryCodes}>Regenerate</Button>
            </div>
            <p className="font-mono text-[10px] text-neutral-500">{ua.recoveryCodes.join(' • ')}</p>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};
