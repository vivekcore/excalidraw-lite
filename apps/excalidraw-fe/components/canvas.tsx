'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Tshape } from '@/draw/types';
import { Game } from '@/draw/Game';
import type { Listener } from '@/hooks/useWebSocket';
import Warning from './warning';
import DrawingControls from './drawing-controls';

export default function Canvas({
  roomId,
  sendMessage,
  subscribe,
}: {
  roomId: string;
  sendMessage: (data: string) => void;
  subscribe: (topic: string, fn: Listener) => () => void;
}) {
  const [color, setColor] = useState('#dfc76a');
  const [shape, setShape] = useState<Tshape>(null);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [copied, setCopied] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const shapeRef = useRef<Tshape>(null);
  const colorRef = useRef(color);
  const strokeWidthRef = useRef(strokeWidth);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(null);
  const router = useRouter();
  const [isAdmin] = useState(() => {
    if (typeof window === 'undefined') return false;
    const adminId = localStorage.getItem('adminId');
    const userId = localStorage.getItem('userId');
    return Boolean(adminId && userId && adminId === userId);
  });

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    strokeWidthRef.current = strokeWidth;
  }, [strokeWidth]);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const game = new Game(
      canvasRef.current,
      roomId,
      colorRef,
      strokeWidthRef,
      shapeRef,
      subscribe,
      sendMessage,
    );
    gameRef.current = game;
    return () => game.destroy();
  }, [roomId, sendMessage, subscribe]);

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

  const handleCopyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy room ID:', error);
    }
  };

  const handleClearCanvas = () => {
    try {
      sendMessage(
        JSON.stringify({
          type: 'shape:deleteAll',
          roomId,
        }),
      );
      setShowConfirm(false);
    } catch (error) {
      console.error('Failed to clear canvas:', error);
    }
  };

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#171613]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full touch-none bg-[#171613]"
        aria-label="Live drawing canvas"
      />
      <DrawingControls
        shape={shape}
        onShapeChange={setShape}
        color={color}
        onColorChange={setColor}
        strokeWidth={strokeWidth}
        onStrokeWidthChange={setStrokeWidth}
        onUndo={() => {
          gameRef.current?.undo();
        }}
        onRedo={() => {
          gameRef.current?.redo();
        }}
        onBack={() => router.push('/room')}
        title="Room sketch"
        mode="live"
        roomId={roomId}
        copied={copied}
        onCopyRoomId={handleCopyRoomId}
        
        onClear={isAdmin ? () => setShowConfirm(true) : undefined}
      />
      <Warning
        isOpen={showConfirm}
        title="Clear this canvas?"
        message="This will remove every shape from the shared room. This action cannot be undone."
        onConfirm={handleClearCanvas}
        onCancel={() => setShowConfirm(false)}
        confirmLabel="Clear canvas"
        isDangerous
      />
    </main>
  );
}
