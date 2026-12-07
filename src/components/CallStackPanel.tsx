import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, Layers, PauseCircle, PlayCircle, Sparkles } from 'lucide-react';
import type { ReturnFlightEvent, StackFrameState } from '../types/visualizer';
import type { ThemeMode } from './CodeEditorPanel';

interface CallStackPanelProps {
  callStack: StackFrameState[];
  returnFlight?: ReturnFlightEvent;
  maxDepthLimit: number;
  theme: ThemeMode;
}

export const CallStackPanel: React.FC<CallStackPanelProps> = ({
  callStack,
  returnFlight,
  maxDepthLimit,
  theme,
}) => {
  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col h-full rounded-xl overflow-hidden border shadow-sm ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#1E293B]/60 border-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-3 py-2 border-b shrink-0 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          <Layers className={`w-4 h-4 ${isLight ? 'text-sky-600' : 'text-sky-400'}`} />
          <span
            className={`text-xs font-bold tracking-wide uppercase ${
              isLight ? 'text-slate-800' : 'text-slate-200'
            }`}
          >
            Call Stack Tower
          </span>
        </div>
        <span className={`text-[11px] font-mono ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          Depth:{' '}
          <span className={`font-bold ${isLight ? 'text-sky-700' : 'text-sky-300'}`}>
            {callStack.length}
          </span>{' '}
          / {maxDepthLimit}
        </span>
      </div>

      {/* Return Value Flight Banner / Animated Pill */}
      <AnimatePresence>
        {returnFlight && (
          <motion.div
            key={`flight-${returnFlight.fromFrameId}-${returnFlight.line}-${returnFlight.value}`}
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className={`mx-3 mt-2.5 px-3 py-2 rounded-lg border shadow-md flex items-center justify-between shrink-0 ${
              isLight
                ? 'bg-purple-50 border-purple-300 text-purple-900'
                : 'bg-gradient-to-r from-purple-950/90 via-fuchsia-950/80 to-purple-950/90 border-purple-400/50 text-purple-200'
            }`}
          >
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className={`w-3.5 h-3.5 animate-pulse ${isLight ? 'text-purple-600' : 'text-purple-300'}`} />
              <span className="font-semibold">Return Value Flowing Down</span>
            </div>
            <motion.div
              initial={{ y: -8 }}
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 0.9 }}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-600 text-white font-mono text-xs font-bold shadow"
            >
              <span>val = {returnFlight.value}</span>
              <ArrowDown className="w-3 h-3" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-to-Top Physical Stack Frames */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto p-3 flex flex-col-reverse gap-2.5 justify-start ${
          isLight ? 'bg-slate-50/50' : ''
        }`}
      >
        {callStack.length === 0 ? (
          <div className="m-auto text-center px-4 py-8">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center mx-auto mb-2.5 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-800/80 border-slate-700'
              }`}
            >
              <Layers className="w-5 h-5 text-slate-400" />
            </div>
            <p className={`text-xs font-semibold ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Call stack is empty
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Step forward to watch stack frames push bottom-to-top.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {callStack.map((frame, index) => {
              const isTop = index === callStack.length - 1;
              const isReturning = frame.status === 'RETURNING';
              const isPaused = frame.status === 'PAUSED';
              const isFlightTarget = returnFlight?.toFrameId === frame.frameId;

              const argsEntries = Object.entries(frame.args);
              const localsEntries = Object.entries(frame.locals);
              const sig = `${frame.methodName}(${argsEntries
                .map(([k, v]) => `${k}=${v}`)
                .join(', ')})`;

              let borderColor = isLight
                ? 'border-slate-200 bg-white shadow-xs'
                : 'border-slate-700/80 bg-[#0F172A]/90';
              if (isReturning) {
                borderColor = isLight
                  ? 'border-purple-400 bg-purple-50 shadow-md shadow-purple-200/50'
                  : 'border-purple-400/70 bg-purple-950/35 shadow-lg shadow-purple-900/25';
              } else if (isTop) {
                borderColor = isLight
                  ? 'border-amber-400 bg-amber-50/80 shadow-md shadow-amber-200/40'
                  : 'border-amber-400/80 bg-gradient-to-br from-slate-900 to-amber-950/25 shadow-lg shadow-amber-900/20';
              } else if (isFlightTarget) {
                borderColor = isLight
                  ? 'border-purple-400 bg-sky-50 ring-1 ring-purple-300'
                  : 'border-purple-400/60 bg-sky-950/30 ring-1 ring-purple-400/40';
              } else if (isPaused) {
                borderColor = isLight
                  ? 'border-sky-300 bg-sky-50/70'
                  : 'border-sky-500/45 bg-sky-950/20';
              }

              return (
                <motion.div
                  key={frame.frameId}
                  layout
                  initial={{ opacity: 0, y: -24, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                  className={`relative rounded-xl border p-2.5 transition-colors ${borderColor}`}
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                            isLight
                              ? 'text-slate-600 bg-slate-100 border border-slate-200'
                              : 'text-slate-400 bg-slate-800/80'
                          }`}
                        >
                          #{index + 1}
                        </span>
                        <span
                          className={`font-mono text-xs font-bold truncate ${
                            isLight ? 'text-slate-900' : 'text-slate-100'
                          }`}
                        >
                          {sig}
                        </span>
                        {frame.thisObjLabel && (
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                              isLight
                                ? 'bg-violet-50 text-violet-800 border-violet-200'
                                : 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                            }`}
                          >
                            this={frame.thisObjLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isReturning ? (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isLight
                              ? 'bg-purple-100 text-purple-800 border-purple-300'
                              : 'bg-purple-500/20 text-purple-300 border-purple-400/40'
                          }`}
                        >
                          RET {frame.returnValue}
                        </span>
                      ) : isPaused ? (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            isLight
                              ? 'bg-sky-100 text-sky-800 border-sky-300'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                          }`}
                        >
                          <PauseCircle className="w-3 h-3" />
                          PAUSED L{frame.waitingAtLine ?? frame.currentLine}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isLight
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                          }`}
                        >
                          <PlayCircle className="w-3 h-3" />
                          ACTIVE L{frame.currentLine}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Variables Table */}
                  {(argsEntries.length > 0 || localsEntries.length > 0) && (
                    <div
                      className={`mt-2 pt-2 border-t grid grid-cols-2 gap-1.5 ${
                        isLight ? 'border-slate-200/80' : 'border-slate-800/90'
                      }`}
                    >
                      {argsEntries.map(([k, v]) => (
                        <div
                          key={`arg-${k}`}
                          className={`flex items-center justify-between gap-1 px-2 py-1 rounded border text-[11px] font-mono ${
                            isLight
                              ? 'bg-white border-slate-200'
                              : 'bg-slate-900/80 border-slate-800'
                          }`}
                        >
                          <span className={`truncate ${isLight ? 'text-sky-700 font-medium' : 'text-sky-300'}`}>
                            {k}
                          </span>
                          <span className={`font-bold truncate ${isLight ? 'text-amber-800' : 'text-amber-200'}`}>
                            {v}
                          </span>
                        </div>
                      ))}
                      {localsEntries.map(([k, v]) => (
                        <div
                          key={`loc-${k}`}
                          className={`flex items-center justify-between gap-1 px-2 py-1 rounded border text-[11px] font-mono ${
                            isLight
                              ? 'bg-slate-50 border-slate-200'
                              : 'bg-slate-900/60 border-slate-800/80'
                          }`}
                        >
                          <span className={`truncate ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                            {k}
                          </span>
                          <span className={`font-bold truncate ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Stack Base Footer */}
      <div
        className={`px-3 py-1.5 border-t text-[10px] font-medium flex items-center justify-between shrink-0 ${
          isLight
            ? 'bg-slate-50 border-slate-200 text-slate-500'
            : 'bg-[#0F172A] border-slate-800 text-slate-500'
        }`}
      >
        <span>Stack Base (Bottom) ↑ Grows Upward</span>
        <span className="font-mono">LIFO Memory</span>
      </div>
    </div>
  );
};
