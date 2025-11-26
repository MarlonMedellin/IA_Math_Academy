import React from 'react';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange }) => {
  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] rounded-lg overflow-hidden border border-gray-700 shadow-inner">
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-gray-700 text-xs text-gray-400 select-none">
        <span>main.py</span>
        <span>Python 3.x</span>
      </div>
      <div className="relative flex-1 w-full h-full">
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="w-full h-full p-4 font-mono text-sm bg-[#1e1e1e] text-[#d4d4d4] resize-none focus:outline-none leading-6"
          style={{ fontFamily: '"Fira Code", "Consolas", monospace' }}
        />
      </div>
    </div>
  );
};
