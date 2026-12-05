'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalGame } from '@/draw/local-draw';
import { TStrokeStyle, type Tshape } from '@/draw/types';
import DrawingControls from './drawing-controls';

export default function LocalCanvas() {
  const [color, setColor] = useState('#dfc76a');
  const [shape, setShape] = useState<Tshape>(null);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [strokeStyle, setStrokeStyle] = useState<TStrokeStyle>("Solid");
  const shapeRef = useRef<Tshape>(null);
  const colorRef = useRef(color);
  const strokeStyleRef = useRef(strokeStyle);
  const strokeWidthRef = useRef(strokeWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<LocalGame>(null);
  const router = useRouter();

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    strokeWidthRef.current = strokeWidth;
  }, [strokeWidth]);

  useEffect(() => {
    strokeStyleRef.current = strokeStyle;
  },[strokeStyle])
  
  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const game = new LocalGame(
      canvasRef.current,
      colorRef,
      strokeWidthRef,
      strokeStyleRef,
      shapeRef,
    );
    gameRef.current = game;
    return () => game.destroy();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case 'v':
        case '1':
          setShape(null);
          break;
        case 'r':
        case '2':
          setShape('rectangle');
          break;
        case 'e':
        case '3':
          setShape('ellipse');
          break;
        case 't':
        case '4':
          setShape('triangle');
          break;
        case 'l':
        case '5':
          setShape('line');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#171613]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full touch-none bg-[#171613]"
        aria-label="Drawing canvas"
      />
      <DrawingControls
        shape={shape}
        onShapeChange={setShape}
        color={color}
        onColorChange={setColor}
        strokeWidth={strokeWidth}
        strokeStyle=''
        onStrokeWidthChange={setStrokeWidth}
        onStrokeStyleChange={setStrokeStyle}
        onUndo={() => {
          gameRef.current?.undo();
        }}
        onRedo={() => {
          gameRef.current?.redo();
        }}
        onBack={() => router.push('/')}
        title="Untitled sketch"
        mode="private"
      />
    </main>
  );
}
