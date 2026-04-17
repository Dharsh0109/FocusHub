import { useRef, useEffect, useState, useCallback } from 'react';
import { getSocket } from '../../socket';

const COLORS = ['#60a5fa', '#f87171', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#ffffff'];

export default function Whiteboard({ roomId }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const lastPos = useRef(null);
  const [color, setColor] = useState('#60a5fa');
  const [size, setSize] = useState(3);
  const [tool, setTool] = useState('pen');

  // Get canvas-relative position accounting for CSS scaling
  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const src = e.touches?.[0] || e;
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top) * scaleY,
    };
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

  // Socket listeners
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
    return () => {
      socket.off('whiteboard:draw', onDraw);
      socket.off('whiteboard:cleared', onClear);
    };
  }, [drawLine]);

  const startDraw = (e) => {
    e.preventDefault();
    drawing.current = true;
    lastPos.current = getPos(e);
  };

  const draw = (e) => {
    e.preventDefault();
    if (!drawing.current || !lastPos.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    const strokeColor = tool === 'eraser' ? '#030712' : color;
    const strokeSize = tool === 'eraser' ? 24 : size;

    drawLine(ctx, lastPos.current, pos, strokeColor, strokeSize);
    getSocket()?.emit('whiteboard:draw', {
      roomId,
      from: lastPos.current,
      to: pos,
      color: strokeColor,
      size: strokeSize,
    });
    lastPos.current = pos;
  };

  const stopDraw = (e) => {
    e?.preventDefault();
    drawing.current = false;
    lastPos.current = null;
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    getSocket()?.emit('whiteboard:clear', { roomId });
  };

  return (
    <div className="card flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Color swatches */}
        <div className="flex gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { setColor(c); setTool('pen'); }}
              title={c}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                color === c && tool === 'pen' ? 'border-white scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Brush size */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Size</span>
          <input
            type="range" min="1" max="20" value={size}
            onChange={(e) => setSize(+e.target.value)}
            className="w-20 accent-primary-500"
          />
          <span className="text-xs text-gray-500 w-4">{size}</span>
        </div>

        {/* Tool toggle */}
        <button
          onClick={() => setTool((t) => (t === 'eraser' ? 'pen' : 'eraser'))}
          className={`btn-ghost text-sm px-3 py-1 ${tool === 'eraser' ? 'bg-gray-700 text-white' : ''}`}
        >
          {tool === 'eraser' ? '✏️ Pen' : '🧹 Eraser'}
        </button>

        <button onClick={clearBoard} className="btn-ghost text-sm px-3 py-1 text-red-400 hover:text-red-300">
          🗑 Clear All
        </button>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={1200}
        height={600}
        className="w-full rounded-lg bg-gray-950 cursor-crosshair touch-none"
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
