import { useRef, useEffect, useState, useCallback } from 'react';
import { getSocket } from '../../socket';

const COLORS = ['#6366f1', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#0f172a'];

export default function Whiteboard({ roomId }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const lastPos = useRef(null);
  const [color, setColor] = useState('#6366f1');
  const [size, setSize] = useState(3);
  const [tool, setTool] = useState('pen');

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const src = e.touches?.[0] || e;
    return { x: (src.clientX - rect.left) * scaleX, y: (src.clientY - rect.top) * scaleY };
  };

  const drawLine = useCallback((ctx, from, to, strokeColor, strokeSize) => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onDraw = ({ from, to, color: c, size: s }) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawLine(ctx, from, to, c, s);
    };
    const onClear = () => {
      const canvas = canvasRef.current;
      canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    };
    socket.on('whiteboard:draw', onDraw);
    socket.on('whiteboard:cleared', onClear);
    return () => { socket.off('whiteboard:draw', onDraw); socket.off('whiteboard:cleared', onClear); };
  }, [drawLine]);

  const startDraw = (e) => { e.preventDefault(); drawing.current = true; lastPos.current = getPos(e); };

  const draw = (e) => {
    e.preventDefault();
    if (!drawing.current || !lastPos.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    const strokeColor = tool === 'eraser' ? '#F8FAFC' : color;
    const strokeSize = tool === 'eraser' ? 24 : size;
    drawLine(ctx, lastPos.current, pos, strokeColor, strokeSize);
    getSocket()?.emit('whiteboard:draw', { roomId, from: lastPos.current, to: pos, color: strokeColor, size: strokeSize });
    lastPos.current = pos;
  };

  const stopDraw = (e) => { e?.preventDefault(); drawing.current = false; lastPos.current = null; };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    getSocket()?.emit('whiteboard:clear', { roomId });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); setTool('pen'); }}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                color === c && tool === 'pen' ? 'border-slate-700 scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Size</span>
          <input type="range" min="1" max="20" value={size} onChange={(e) => setSize(+e.target.value)}
            className="w-20 accent-indigo-500" />
          <span className="text-xs text-slate-400 w-4">{size}</span>
        </div>

        <button
          onClick={() => setTool((t) => (t === 'eraser' ? 'pen' : 'eraser'))}
          className={`text-sm px-3 py-1 rounded-lg border transition-colors ${
            tool === 'eraser'
              ? 'bg-slate-100 border-slate-300 text-slate-700'
              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {tool === 'eraser' ? '✏️ Pen' : '🧹 Eraser'}
        </button>

        <button onClick={clearBoard} className="text-sm px-3 py-1 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors">
          🗑 Clear All
        </button>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={1200}
        height={600}
        className="w-full rounded-xl bg-slate-50 cursor-crosshair touch-none border border-slate-100"
        style={{ maxHeight: '520px' }}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={stopDraw}
      />
    </div>
  );
}
