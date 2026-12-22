import React from 'react';

export interface ServiceCourtMiniDiagramProps {
  serverSide: 'A' | 'B';
  serverScore: number;
  sideAName: string;
  sideBName: string;
}

export const ServiceCourtMiniDiagram: React.FC<ServiceCourtMiniDiagramProps> = ({
  serverSide,
  serverScore,
  sideAName,
  sideBName,
}) => {
  const isEven = serverScore % 2 === 0;
  const boxLabel = isEven ? 'Right (Even)' : 'Left (Odd)';

  return (
    <div
      data-testid="service-court-mini-diagram"
      className="mx-3 mt-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-[11px]"
    >
      <div className="flex items-center gap-2">
        <span className="font-bold text-emerald-700 dark:text-emerald-300">
          Serving: {serverSide === 'A' ? sideAName : sideBName}
        </span>
        <span className="text-slate-500 dark:text-zinc-400">• {boxLabel} Box</span>
      </div>
      <div className="flex items-center gap-1" aria-label="Service court box">
        <span className={`w-3.5 h-2.5 rounded-[2px] border ${!isEven ? 'bg-emerald-500 border-emerald-400' : 'border-emerald-500/40'}`} title="Left (Odd)" />
        <span className={`w-3.5 h-2.5 rounded-[2px] border ${isEven ? 'bg-emerald-500 border-emerald-400' : 'border-emerald-500/40'}`} title="Right (Even)" />
      </div>
    </div>
  );
};
