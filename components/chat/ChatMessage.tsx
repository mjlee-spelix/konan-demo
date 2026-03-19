import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '@/types/chat';

export default function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const isDocs = message.type === 'docs';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-md'
            : isDocs
              ? 'bg-amber-50 text-gray-900 rounded-bl-md border border-amber-200'
              : 'bg-gray-100 text-gray-900 rounded-bl-md'
        }`}
      >
        {isDocs && (
          <p className="text-xs font-semibold text-amber-600 mb-2">참고 문서</p>
        )}
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="text-sm markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        )}
        <p
          className={`text-xs mt-1 ${
            isUser ? 'text-blue-200' : isDocs ? 'text-amber-400' : 'text-gray-400'
          }`}
        >
          {message.timestamp.toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  );
}
