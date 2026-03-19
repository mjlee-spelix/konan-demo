'use client';

import { useState } from 'react';
import { Person, ApprovalDocument } from '@/types/legacy-approval';
import { logger } from '@/lib/logger';
import { config } from '@/lib/legacy-approval-config';

interface ApprovalSectionProps {
  onSearch: (firstName: string, lastName: string) => Promise<Person[]>;
  onSubmit: (document: Partial<ApprovalDocument>) => Promise<void>;
  latestRecord?: { name: string; title: string };
}

export default function ApprovalSection({ onSearch, onSubmit, latestRecord }: ApprovalSectionProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [searchResults, setSearchResults] = useState<Person[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSearch = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      logger.warn('First name and last name are required');
      return;
    }

    setIsSearching(true);
    try {
      const results = await onSearch(firstName, lastName);
      setSearchResults(results.map(person => ({ ...person, selected: false })));
      logger.info('Search completed', { count: results.length });
    } catch (error) {
      logger.error('Search failed', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSearchResults(prev => {
      const updated = prev.map(person =>
        person.id === id ? { ...person, selected: !person.selected } : person
      );

      const selectedPersons = updated.filter(p => p.selected);
      const emails = selectedPersons.map(p => p.email).filter(Boolean).join(', ');
      setEmail(emails);

      return updated;
    });
  };

  const handleAiGenerate = async () => {
    if (!title.trim() || !content.trim()) {
      logger.warn('제목과 내용을 간단하게라도 입력해주세요');
      alert('제목과 내용을 간단하게라도 입력해주세요.\nAI가 이를 바탕으로 풍부한 협조 요청 문서를 작성합니다.');
      return;
    }

    setIsGenerating(true);
    try {
      logger.info('Calling AI approval writing API', { title, content });

      const response = await fetch(config.webhooks.aiWriteApproval, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approval_title: title,
          approval_context: content,
        }),
      });

      if (!response.ok) throw new Error('AI generation failed');

      const data = await response.json();

      if (data.status === 'success' && data.approval) {
        setTitle(data.approval.title);
        setContent(data.approval.context);
        logger.info('AI approval generated successfully');
      } else {
        throw new Error('Invalid AI response format');
      }
    } catch (error) {
      logger.error('AI generation error', error);
      alert('AI 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!email.trim() || !title.trim() || !content.trim()) {
      logger.warn('All fields are required');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        email,
        title,
        content,
        status: 'pending',
      });
      logger.info('Approval submitted');
      setEmail('');
      setTitle('');
      setContent('');
      setSearchResults([]);
    } catch (error) {
      logger.error('Approval submission failed', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <div className="grid grid-cols-2 gap-8 mb-8">
        {/* Left Column: Search Form */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>🔍</span>
                <span>업무 협조 요청 - 사람 검색</span>
              </h2>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                    placeholder="John"
                    disabled={isSearching}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                    placeholder="Doe"
                    disabled={isSearching}
                  />
                </div>

                <button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="w-full bg-blue-600 text-white py-2.5 px-6 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 text-sm"
                >
                  {isSearching ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>검색 중...</span>
                    </>
                  ) : (
                    'DB 검색'
                  )}
                </button>
              </div>

              <hr className="border-gray-200" />

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-xs font-semibold text-gray-700 mb-1">최신 기록</p>
                {latestRecord ? (
                  <p className="text-sm text-gray-900">
                    {latestRecord.name} - &quot;{latestRecord.title}&quot;
                  </p>
                ) : (
                  <p className="text-sm text-gray-500">기록 없음</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Search Results */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>📊</span>
                <span>검색 결과</span>
              </h2>
            </div>

            <div className="p-6">
              {searchResults.length === 0 ? (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <p className="text-sm text-gray-600">
                    💡 검색 결과가 표시됩니다
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {searchResults.map((person, index) => (
                    <div
                      key={`approval-person-${index}`}
                      className="flex items-start justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {person.firstName} {person.lastName}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">{person.email}</p>
                        {person.department && (
                          <p className="text-xs text-gray-500 mt-0.5">{person.department}</p>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={person.selected || false}
                        onChange={() => handleToggleSelect(person.id)}
                        className="w-5 h-5 border-gray-300 rounded cursor-pointer text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Approval Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <span>✍️</span>
            <span>업무 협조 문서 작성 및 전송</span>
          </h2>
        </div>

        <div className="p-6">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="user@example.com"
                disabled={isSubmitting}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                문서를 받을 이메일 주소
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                제목 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="간단히 입력하세요 (예: 비용 처리 요청)"
                disabled={isSubmitting || isGenerating}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                💡 간단하게 입력 후 [AI 생성] 버튼을 누르면 자동으로 풍부한 문서를 작성합니다
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                문서 내용 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm resize-none"
                placeholder="간단히 입력하세요 (예: 3월 3일 접대비 30만원 처리 요청)"
                disabled={isSubmitting || isGenerating}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || isSubmitting}
                className="bg-purple-600 text-white py-2.5 px-8 rounded-md font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 text-sm"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>AI 생성 중...</span>
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    <span>AI 생성</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || isGenerating}
                className="bg-blue-600 text-white py-2.5 px-8 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 text-sm"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>송신 중...</span>
                  </>
                ) : (
                  '문서 송신'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
