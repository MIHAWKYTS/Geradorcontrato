"use client";

import Link from 'next/link';
import ProposalBuilder from '@/components/v4/ProposalBuilder';

export default function V4EditorPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header do Dashboard V4 */}
      <header className="bg-[#1a1a1a] px-6 py-4 flex items-center justify-between shadow-md z-20">
        <div className="flex items-center gap-4">
          <div className="bg-[#ff0000] text-white font-black px-3 py-1.5 rounded text-sm tracking-widest">
            ROCKET
          </div>
          <h1 className="text-xl font-bold text-white">
            Dashboard <span className="text-gray-400 font-normal">/</span> Criação de Propostas <span className="text-[#ff0000]">V4</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/templates"
            className="text-gray-400 hover:text-white text-xs transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Galeria
          </Link>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest border border-gray-700 px-3 py-1 rounded">
            Drag & Drop Builder
          </div>
        </div>
      </header>

      {/* Editor Principal V4 */}
      <ProposalBuilder />
    </main>
  );
}
