import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

interface ConsoleProps {
  output: string;
  status: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'ERROR';
}

export const Console: React.FC<ConsoleProps> = ({ output, status }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [output]);

  return (
    <div className="flex flex-col h-full bg-black rounded-lg overflow-hidden border border-gray-700 font-mono text-sm">
      <div className="flex items-center px-4 py-2 bg-gray-800 border-b border-gray-700 text-gray-400 text-xs select-none">
        <Terminal size={14} className="mr-2" />
        <span>Terminal / Output</span>
      </div>
      <div className="flex-1 p-4 overflow-y-auto text-green-400 whitespace-pre-wrap">
        {status === 'RUNNING' && (
          <div className="animate-pulse text-yellow-400">Executing script...</div>
        )}
        {output}
        <div ref={endRef} />
      </div>
    </div>
  );
};
