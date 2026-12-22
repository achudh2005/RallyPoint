export interface VoiceCommandPlayer {
  id: string;
  name: string;
  side: 'A' | 'B';
}

export type ParsedVoiceCommand =
  | { type: 'POINT'; playerId: string; playerName: string }
  | { type: 'DROP'; playerId: string; playerName: string }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'UNKNOWN'; transcript: string };

/**
 * Parses spoken text like "point Anu", "drop Rahul", "undo", "redo"
 */
export function parseVoiceCommand(
  transcript: string,
  players: VoiceCommandPlayer[]
): ParsedVoiceCommand {
  const clean = transcript.trim().toLowerCase();
  if (!clean) return { type: 'UNKNOWN', transcript };

  if (clean === 'undo' || clean.includes('undo last')) {
    return { type: 'UNDO' };
  }
  if (clean === 'redo') {
    return { type: 'REDO' };
  }

  const isDrop = clean.startsWith('drop') || clean.includes('fault') || clean.includes('error');
  const isPoint = clean.startsWith('point') || clean.startsWith('score') || clean.startsWith('plus');

  if (isPoint || isDrop) {
    const matched = players.find((p) => {
      const first = p.name.toLowerCase().split(' ')[0] || '';
      return (
        clean.includes(p.name.toLowerCase()) ||
        (first.length >= 2 && clean.includes(first))
      );
    });
    if (matched) {
      return {
        type: isDrop ? 'DROP' : 'POINT',
        playerId: matched.id,
        playerName: matched.name,
      };
    }
  }

  return { type: 'UNKNOWN', transcript };
}

export function isVoiceRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startVoiceListener(
  players: VoiceCommandPlayer[],
  onCommand: (cmd: ParsedVoiceCommand) => void,
  onError?: (msg: string) => void
): () => void {
  if (typeof window === 'undefined') {
    onError?.('Voice scoring requires a browser environment.');
    return () => {};
  }
  const w = window as unknown as Record<string, any>;
  const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SpeechRec) {
    onError?.('Speech recognition is not supported on this device/browser.');
    return () => {};
  }

  const recognition = new SpeechRec();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onresult = (event: any) => {
    const lastIdx = event.results.length - 1;
    const transcript = event.results[lastIdx]?.[0]?.transcript || '';
    if (transcript) {
      onCommand(parseVoiceCommand(transcript, players));
    }
  };

  recognition.onerror = (ev: any) => {
    onError?.(ev?.error ? `Mic error: ${ev.error}` : 'Microphone permission denied');
  };

  try {
    recognition.start();
  } catch {
    onError?.('Could not start microphone listener.');
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
