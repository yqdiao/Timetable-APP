/**
 * Quick Add Component
 * 
 * This component allows users to quickly add multiple events using natural language.
 * Features:
 * - Textarea for entering event descriptions
 * - Parses natural language input
 * - Shows success/error toasts for each event
 * - Auto-navigates to the first added event's date
 * 
 * Supported formats:
 * - `Meeting March 6 14:00-16:00`
 * - `Review May 20`
 * - `Lunch 25 March 12:00`
 * - `Workshop 10 April 9:00-17:00`
 */

import { useState, useRef } from 'react';
import { parseMultipleEvents } from '../utils/eventParser';
import { EventFormData } from '../types';
import { Plus, Loader2, CheckCircle, XCircle } from 'lucide-react';

interface QuickAddProps {
  onAddEvents: (events: EventFormData[]) => Promise<void>;
  onNavigateToDate: (date: Date) => void;
}

const QuickAdd = ({ onAddEvents, onNavigateToDate }: QuickAddProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<Array<{ event: EventFormData; error?: string }>>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * Handle opening the quick add panel
   */
  const handleOpen = () => {
    setIsOpen(true);
    setInput('');
    setResults([]);
    // Focus textarea after animation
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
  };

  /**
   * Handle closing the quick add panel
   */
  const handleClose = () => {
    setIsOpen(false);
  };

  /**
   * Handle parsing and adding events
   */
  const handleAdd = async () => {
    if (!input.trim()) {
      handleClose();
      return;
    }

    setIsProcessing(true);
    setResults([]);

    // Parse events from natural language input
    const parsedEvents = parseMultipleEvents(input);
    
    // Filter out null results
    const validEvents = parsedEvents.filter(e => e !== null) as Array<{ event: EventFormData; error?: string }>;
    
    setResults(validEvents);

    // Extract events without errors
    const eventsToAdd = validEvents
      .filter(e => !e.error)
      .map(e => e.event);

    if (eventsToAdd.length > 0) {
      // Add events
      await onAddEvents(eventsToAdd);
      
      // Navigate to the first event's date
      const firstEvent = eventsToAdd[0];
      const firstDate = new Date(firstEvent.start);
      onNavigateToDate(firstDate);
    }

    setIsProcessing(false);

    // Auto-close after 2 seconds if successful
    if (eventsToAdd.length > 0 && validEvents.every(e => !e.error)) {
      setTimeout(() => {
        handleClose();
      }, 2000);
    }
  };

  /**
   * Handle keyboard shortcut (Enter to submit, Ctrl+Enter for new line)
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <>
      {/* Quick Add Button */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Quick Add
        </button>
      )}

      {/* Quick Add Panel */}
      {isOpen && (
        <div className="card">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Quick Add Events</h3>
            <p className="text-sm text-slate-600 mb-3">
              Enter events one per line. Example: "Meeting March 6 14:00-16:00"
            </p>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Meeting March 6 14:00-16:00&#10;Review May 20&#10;Lunch 25 March 12:00&#10;Workshop 10 April 9:00-17:00`}
              className="w-full h-40 px-4 py-3 border border-slate-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-primary-500
                         focus:border-transparent transition-all duration-200
                         resize-none font-mono text-sm"
              disabled={isProcessing}
            />
          </div>

          {/* Results */}
          {results.length > 0 && (
            <div className="mb-4 space-y-2 max-h-40 overflow-y-auto">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                    result.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                  }`}
                >
                  {result.error ? (
                    <>
                      <XCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{result.error}: {result.event.title}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Added: {result.event.title}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleClose}
              disabled={isProcessing}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={isProcessing || !input.trim()}
              className="btn btn-primary flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Events
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default QuickAdd;
