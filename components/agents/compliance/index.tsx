'use client';

import { useState } from 'react';
import { useComplianceChat } from './useComplianceChat';
import SettingsPanel from './SettingsPanel';
import ChatPanel from './ChatPanel';
import SampleSelector from './SampleSelector';
import ApiLogPanel from './ApiLogPanel';

export default function ComplianceDiagnosisDemo() {
  const chat = useComplianceChat();
  const [logOpen, setLogOpen] = useState(false);

  return (
    <div className="w-full h-full bg-[#0b0f14] overflow-hidden flex">
      <div className="w-full h-full flex gap-4 p-4">
        {/* Left: Settings */}
        <div className="w-[360px] shrink-0 overflow-y-auto custom-scrollbar">
          <SettingsPanel
            apiUrl={chat.apiUrl}
            onApiUrlChange={chat.setApiUrl}
            inputText={chat.inputText}
            onInputTextChange={chat.setInputText}
            sending={chat.sending}
            onSend={chat.send}
            onClear={chat.clearAll}
            onOpenLog={() => setLogOpen(true)}
          >
            <SampleSelector onSelect={chat.setInputText} />
          </SettingsPanel>
        </div>

        {/* Right: Chat */}
        <div className="flex-1 min-w-0">
          <ChatPanel
            messages={chat.messages}
            status={chat.status}
            httpMeta={chat.httpMeta}
            sending={chat.sending}
          />
        </div>
      </div>

      {/* Modal: API Log */}
      {logOpen && (
        <ApiLogPanel
          logEntries={chat.logEntries}
          steps={chat.steps}
          progress={chat.progress}
          timerDisplay={chat.timerDisplay}
          timerActive={chat.timerActive}
          onClose={() => setLogOpen(false)}
        />
      )}
    </div>
  );
}
