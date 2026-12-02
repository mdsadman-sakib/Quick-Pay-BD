'use client';

import { Sparkles } from 'lucide-react';
import { QUICK_TOPICS } from './constants';

interface Props {
  onTopicClick: () => void;
}

export function SupportQuickTopics({ onTopicClick }: Props) {
  return (
    <div className="mb-5">
      <h2 className="text-[13px] font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        Quick Help Topics
      </h2>
      <div className="grid grid-cols-3 gap-2">
        {QUICK_TOPICS.map((topic) => (
          <button
            key={topic.label}
            onClick={onTopicClick}
            className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm hover:shadow-md active:scale-95 transition-all flex flex-col items-center gap-1.5"
          >
            <div
              className={`w-9 h-9 rounded-lg ${topic.bg} flex items-center justify-center`}
            >
              <topic.icon
                className={`w-4 h-4 ${topic.color}`}
                strokeWidth={2.4}
              />
            </div>
            <span className="text-[10.5px] font-bold text-slate-700 text-center leading-tight">
              {topic.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}