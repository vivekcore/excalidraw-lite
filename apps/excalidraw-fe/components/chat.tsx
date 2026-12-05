import { BACKEND_URL } from '@/config';
import { Listener } from '@/hooks/useWebSocket';
import { api } from '@/lib/axios';
import { MessageSquare, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
interface message {
  userId: string;
  message: string;
}

const Chat = ({
  subscribe,
  sendMessage,
  roomId,
}: {
  subscribe: (topic: string, fn: Listener) => () => void;
  sendMessage: (data: string) => void;
  roomId: string;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [ServerRes, setServerRes] = useState<Set<message>>(new Set());

  const LogedUser = localStorage.getItem('userId') as string;
  useEffect(() => {
    const fetchChats = async () => {
      try {
        const chats = await api.get(`${BACKEND_URL}/room/chats/${roomId}`);
        const data = chats.data.data as message[];
        setServerRes(
          new Set(
            data.map((val) => ({
              userId: val.userId,
              message: val.message,
            })),
          ),
        );
      } catch (error) {
        console.error('Failed to fetch chats', error);
      }
    };

    if (roomId) {
      fetchChats();
    }
  }, [roomId]);

  useEffect(() => {
    const unsub = subscribe('chat', (data) => {
      setServerRes((prev) =>
        new Set(prev).add({
          userId: data.userId as string,
          message: data.message as string,
        }),
      );
    });
    return unsub;
  }, [subscribe]);

  const handleMessage = () => {
    if (!inputRef.current) return;
    const message = inputRef.current?.value.trim();
    inputRef.current.value = '';

    const data = {
      type: 'chat',
      message: message,
      roomId,
    };
    sendMessage(JSON.stringify(data));
    setServerRes((prev) => new Set(prev).add({ userId: LogedUser, message }));
  };
  return (
    <aside className="fixed bottom-[4.75rem] right-3 z-40 flex max-h-[30vh] w-[calc(100vw-1.5rem)] flex-col rounded-2xl border border-[#454238] bg-[#201f1b]/95 p-3 shadow-xl shadow-black/30 backdrop-blur transition-all duration-200 sm:bottom-6 sm:right-6 sm:max-h-[52vh] sm:w-80">
      <div className="mb-3 flex items-center justify-between border-b border-[#37352e] pb-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#dfc76a]/10 text-[#dfc76a]">
            <MessageSquare className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold text-[#f4f0e8]">
            Room chat
          </span>
        </div>
        <span className="max-w-28 truncate rounded-full bg-[#292721] px-2.5 py-1 font-mono text-[10px] text-[#aaa497]">
          #{roomId}
        </span>
      </div>

      <div className="min-h-24 flex-1 space-y-2 overflow-y-auto pr-1">
        {ServerRes.size === 0 ? (
          <p className="py-4 text-center text-xs text-[#827d72]">
            Your conversation starts here.
          </p>
        ) : (
          [...ServerRes.values()].map((data, index) => (
            <div
              className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-5 ${
                data.userId === LogedUser
                  ? 'ml-auto rounded-br-md bg-[#dfc76a] text-[#171613]'
                  : 'rounded-bl-md bg-[#292721] text-[#e2ded5]'
              }`}
              key={index}
            >
              {data.message}
            </div>
          ))
        )}
      </div>

      <div className="mt-3 flex gap-2 border-t border-[#37352e] pt-3">
        <input
          className="min-w-0 flex-1 rounded-xl border border-[#454238] bg-[#292721] px-3 py-2 text-sm text-[#f4f0e8] outline-none transition-colors placeholder:text-[#827d72] focus:border-[#dfc76a] focus:ring-4 focus:ring-[#dfc76a]/10"
          ref={inputRef}
          type="text"
          placeholder="Write a message..."
        />
        <button
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#dfc76a] text-[#171613] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecd981] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfc76a]"
          onClick={handleMessage}
          aria-label="Send message"
          title="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};

export default Chat;
