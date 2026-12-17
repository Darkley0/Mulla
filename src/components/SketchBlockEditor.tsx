import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Circle,
  Download,
  Eraser,
  Grid,
  Highlighter,
  Minus,
  Pen,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import {AppLanguage, SketchBlock, SketchPaperStyle} from '../types';

interface SketchBlockEditorProps {
  block: SketchBlock;
  language: AppLanguage;
  canDelete: boolean;
  onChange: (updated: SketchBlock) => void;
  onDelete: () => void;
}

type DrawTool = 'pen' | 'highlighter' | 'eraser' | 'line' | 'rect' | 'circle';

const PEN_COLORS = [
  {name: 'Obsidian', hex: '#0f172a'},
  {name: 'Emerald', hex: '#065f46'},
  {name: 'Gold', hex: '#b45309'},
  {name: 'Cobalt', hex: '#1d4ed8'},
  {name: 'Crimson', hex: '#be123c'},
];

const WIDTH_OPTIONS = [
  {label: 'Fine', size: 2.5},
  {label: 'Med', size: 5.5},
  {label: 'Bold', size: 11},
];

export const SketchBlockEditor: React.FC<SketchBlockEditorProps> = ({
  block,
  language,
  canDelete,
  onChange,
  onDelete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const startPointRef = useRef<{x: number; y: number} | null>(null);
  const isDrawingRef = useRef(false);

  const [tool, setTool] = useState<DrawTool>('pen');
  const [color, setColor] = useState('#0f172a');
  const [strokeWidth, setStrokeWidth] = useState(5.5);
  const [history, setHistory] = useState<string[]>([]);

  const CANVAS_W = 900;
  const CANVAS_H = 520;

  // Load saved sketch dataUrl onto canvas when block changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (block.dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      };
      img.src = block.dataUrl;
    }
  }, [block.id]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return {x: 0, y: 0};
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    setHistory((prev) => [...prev.slice(-20), url]);
  }, []);

  const persistCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange({
      ...block,
      dataUrl: canvas.toDataURL('image/png'),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    pushHistory();
    isDrawingRef.current = true;
    const pt = getPoint(e);
    startPointRef.current = pt;

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      snapshotRef.current = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      return;
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = strokeWidth * 3.2;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = strokeWidth * 3.4;
      ctx.strokeStyle = color;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = color;
    }

    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !startPointRef.current) return;

    const pt = getPoint(e);

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      if (snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
      }
      const start = startPointRef.current;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (tool === 'line') {
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(pt.x, pt.y);
      } else if (tool === 'rect') {
        ctx.strokeRect(start.x, start.y, pt.x - start.x, pt.y - start.y);
      } else if (tool === 'circle') {
        const radius = Math.hypot(pt.x - start.x, pt.y - start.y);
        ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = strokeWidth * 3.2;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = strokeWidth * 3.4;
      ctx.strokeStyle = color;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = color;
    }

    ctx.beginPath();
    ctx.moveTo(startPointRef.current.x, startPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    startPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    startPointRef.current = null;
    snapshotRef.current = null;
    persistCanvas();
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || history.length === 0) return;
    const prevUrl = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      persistCanvas();
    };
    img.src = prevUrl;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    persistCanvas();
  };

  const cyclePaperStyle = () => {
    const order: SketchPaperStyle[] = ['grid', 'lined', 'dotted', 'blank'];
    const next = order[(order.indexOf(block.paperStyle) + 1) % order.length];
    onChange({...block, paperStyle: next});
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_W;
    exportCanvas.height = CANVAS_H;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.drawImage(canvas, 0, 0);
    const url = exportCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(block.title || 'sketch').toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const paperBackgroundStyle: React.CSSProperties =
    block.paperStyle === 'grid'
      ? {
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }
      : block.paperStyle === 'lined'
        ? {
            backgroundImage:
              'linear-gradient(to bottom, transparent 27px, rgba(15, 23, 42, 0.08) 28px)',
            backgroundSize: '100% 28px',
          }
        : block.paperStyle === 'dotted'
          ? {
              backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.16) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }
          : {};

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-emerald-900/60 bg-white dark:bg-[#111e1b] overflow-hidden shadow-xs">
      {/* Top title & utility bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-100 dark:border-emerald-950 bg-slate-50/80 dark:bg-[#0d1815]">
        <input
          type="text"
          value={block.title}
          onChange={(e) => onChange({...block, title: e.target.value})}
          placeholder={language === 'ar' ? 'عنوان الرسم...' : 'Sketch title...'}
          className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
        />

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={cyclePaperStyle}
            title="Switch paper background"
            className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 capitalize whitespace-nowrap"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{block.paperStyle}</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            title="Undo stroke"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-emerald-900/50 disabled:opacity-35"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            title="Save PNG image"
            className="min-h-[34px] px-2.5 flex items-center gap-1 rounded-lg text-xs font-semibold text-emerald-800 dark:text-amber-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete sketch"
              className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Drawing tool & color strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-100 dark:border-emerald-950 bg-white dark:bg-[#111e1b]">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              {id: 'pen', icon: Pen, label: 'Pen'},
              {id: 'highlighter', icon: Highlighter, label: 'Marker'},
              {id: 'eraser', icon: Eraser, label: 'Eraser'},
              {id: 'line', icon: Minus, label: 'Line'},
              {id: 'rect', icon: Square, label: 'Box'},
              {id: 'circle', icon: Circle, label: 'Circle'},
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                title={item.label}
                className={`min-w-[38px] min-h-[38px] px-2 flex items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  active
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-emerald-950'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          {/* Ink Colors */}
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => {
                  setColor(c.hex);
                  if (tool === 'eraser') setTool('pen');
                }}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  color === c.hex && tool !== 'eraser'
                    ? 'border-amber-500 scale-110'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
                style={{backgroundColor: c.hex}}
              />
            ))}
          </div>

          <span className="w-px h-5 bg-slate-200 dark:bg-emerald-900" />

          {/* Width Presets */}
          <div className="flex items-center gap-1">
            {WIDTH_OPTIONS.map((w) => (
              <button
                key={w.label}
                type="button"
                onClick={() => setStrokeWidth(w.size)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  strokeWidth === w.size
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-emerald-950'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap"
          >
            {language === 'ar' ? 'مسح' : 'Clear'}
          </button>
        </div>
      </div>

      {/* Responsive Touch Canvas */}
      <div className="bg-white relative w-full" style={paperBackgroundStyle}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{touchAction: 'none'}}
          className="w-full h-auto block cursor-crosshair select-none"
        />
      </div>
    </div>
  );
};
