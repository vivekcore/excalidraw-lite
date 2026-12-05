'use client';
import Canvas from './canvas';
import { useWebSocket } from '@/hooks/useWebSocket';
import Chat from './chat';
import { useEffect, useState } from 'react';
import { Wifi, Frown } from 'lucide-react';
import { api } from '@/lib/axios';
import { useRouter } from 'next/navigation';

const RoomCanvas = ({ roomId }: { roomId: string }) => {
  const { socket, status, sendMessage, subscribe } = useWebSocket();
  const router = useRouter();
  const [roomStatus, setRoomStatus] = useState<'loading' | 'valid' | 'invalid'>(
    'loading',
  );

  useEffect(() => {
    async function getRoom() {
      try {
        const response = await api.get(`/room/find/${roomId}`);
        if (response.data.data !== null) {
          localStorage.setItem('adminId', response.data.data.adminId);
          setRoomStatus('valid');
        } else {
          setRoomStatus('invalid');
        }
      } catch {
        setRoomStatus('invalid');
      }
    }

    getRoom();
  }, [roomId]);

  useEffect(() => {
    if (!socket || roomStatus !== 'valid') return;
    const data = JSON.stringify({
      type: 'join_room',
      roomId,
    });
    sendMessage(data);
  }, [sendMessage, roomId, socket, roomStatus]);

  if (roomStatus === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#171613] px-5">
        <div className="flex items-center gap-3 rounded-2xl border border-[#454238] bg-[#201f1b] px-5 py-4 text-sm font-medium text-[#c4c0b7] shadow-lg shadow-black/30">
          <Wifi className="h-5 w-5 animate-pulse text-[#dfc76a]" />
          Checking room...
        </div>
      </div>
    );
  }

  if (roomStatus === 'invalid') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#171613] px-5">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#454238] bg-[#201f1b] p-8 text-center shadow-xl shadow-black/30">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#e58b7d]/10">
            <Frown className="h-7 w-7 text-[#e58b7d]" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-[#f4f0e8]">
            Room not found
          </h1>
          <p className="text-sm text-[#aaa497]">
            This room may have expired or the link may be incorrect.
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-2 rounded-xl bg-[#dfc76a] px-4 py-2.5 text-sm font-semibold text-[#171613] transition-colors hover:bg-[#ecd981]"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (status === 'connecting' || socket === null) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#171613] px-5">
        <div className="flex items-center gap-3 rounded-2xl border border-[#454238] bg-[#201f1b] px-5 py-4 text-sm font-medium text-[#c4c0b7] shadow-lg shadow-black/30">
          <Wifi className="h-5 w-5 animate-pulse text-[#dfc76a]" />
          Connecting to room
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#171613]">
      <Canvas
        sendMessage={sendMessage}
        subscribe={subscribe}
        roomId={roomId}
      ></Canvas>
      <Chat sendMessage={sendMessage} subscribe={subscribe} roomId={roomId} />
    </div>
  );
};

export default RoomCanvas;
