import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Eraser, Redo2, Trash2, Undo2, X } from 'lucide-react';

interface GreenBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionContext?: string;
  onAttachSolution?: (dataUrl: string) => void;
}

const PEN_COLORS = [
  { name: 'White Chalk', hex: '#FFFFFF', ring: 'ring-white' },
  { name: 'Yellow Chalk', hex: '#FACC15', ring: 'ring-yellow-400' },
  { name: 'Blue Chalk', hex: '#38BDF8', ring: 'ring-sky-400' },
  { name: 'Red Marker', hex: '#F87171', ring: 'ring-red-400' },
  { name: 'Black Marker', hex: '#111827', ring: 'ring-slate-900' },
];

const BOARD_BG = '#0D3B26';

export const GreenBoardModal: React.FC<GreenBoardModalProps> = ({
  isOpen,
  onClose,
  questionContext,
  onAttachSolution,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [color, setColor] = useState('#FFFFFF');
  const [penSize, setPenSize] = useState(4);
  const [isEraser, setIsEraser] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width));
    const height = Math.max(300, Math.floor(rect.height));
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = BOARD_BG;
    ctx.fillRect(0, 0, width, height);

    // Subtle chalkboard border lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    const initial = ctx.getImageData(0, 0, width, height);
    setHistory([initial]);
    setHistoryIndex(0);
  }, [isOpen]);

  if (!isOpen) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(snap);
    // Keep last 30 undo steps to bound memory
    if (nextHistory.length > 30) nextHistory.shift();
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? BOARD_BG : color;
    ctx.lineWidth = isEraser ? penSize * 4 : penSize;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    pushSnapshot();
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const nextIdx = historyIndex - 1;
    ctx.putImageData(history[nextIdx], 0, 0);
    setHistoryIndex(nextIdx);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const nextIdx = historyIndex + 1;
    ctx.putImageData(history[nextIdx], 0, 0);
    setHistoryIndex(nextIdx);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = BOARD_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushSnapshot();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `GreenBoard_Unsolved_299wala_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleAttach = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onAttachSolution) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
    onAttachSolution(dataUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#072618] flex flex-col">
      {/* Top Toolbar */}
      <div className="bg-[#0A3120] border-b border-emerald-900 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm sm:text-base font-bold text-white whitespace-nowrap">
            Green Board — Unsolved.299wala.com
          </span>
        </div>

        {/* Drawing Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 bg-[#062015] px-2.5 py-1.5 rounded-xl border border-emerald-800">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => {
                  setColor(c.hex);
                  setIsEraser(false);
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-7 h-7 rounded-full border border-white/40 cursor-pointer transition-transform ${
                  !isEraser && color === c.hex ? 'scale-110 ring-2 ring-offset-2 ring-offset-[#062015] ' + c.ring : ''
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 bg-[#062015] px-3 py-1.5 rounded-xl border border-emerald-800 text-xs text-emerald-100">
            <label htmlFor="pen-size-slider" className="whitespace-nowrap">
              Size: {penSize}px
            </label>
            <input
              id="pen-size-slider"
              type="range"
              min={2}
              max={20}
              value={penSize}
              onChange={(e) => setPenSize(Number(e.target.value))}
              className="w-20 accent-emerald-400 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 min-h-[40px] cursor-pointer ${
              isEraser
                ? 'bg-amber-400 text-slate-900'
                : 'bg-[#062015] text-emerald-100 border border-emerald-800 hover:bg-emerald-900'
            }`}
          >
            <Eraser className="w-4 h-4" />
            <span>Eraser</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-2 rounded-xl bg-[#062015] text-emerald-100 border border-emerald-800 hover:bg-emerald-900 disabled:opacity-40 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-2 rounded-xl bg-[#062015] text-emerald-100 border border-emerald-800 hover:bg-emerald-900 disabled:opacity-40 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-xl bg-[#062015] text-red-200 border border-emerald-800 hover:bg-red-950/60 text-xs font-semibold flex items-center gap-1.5 min-h-[40px] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Save Image</span>
          </button>

          {onAttachSolution && (
            <button
              type="button"
              onClick={handleAttach}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px] cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Attach to Reply</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
            aria-label="Close Green Board"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Optional Question Prompt Banner */}
      {questionContext && (
        <div className="bg-[#092C1D] border-b border-emerald-900/80 px-4 sm:px-6 py-2 text-xs sm:text-sm text-emerald-100 max-h-20 overflow-y-auto">
          <span className="font-bold text-yellow-300 mr-2">Question:</span>
          {questionContext}
        </div>
      )}

      {/* Chalkboard Canvas Area */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden p-2 sm:p-4">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full rounded-xl shadow-2xl border-4 border-[#5C3A21] touch-none cursor-crosshair block"
        />
      </div>
    </div>
  );
};
