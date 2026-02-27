/**
 * Natural Language Event Parser
 * 
 * This utility parses natural language input to create calendar events.
 * Supported formats:
 * - `Meeting March 6 14:00-16:00` (title + date + time range)
 * - `Review May 20` (title + date only)
 * - `Lunch 25 March 12:00` (title + date + start time only)
 * - `Workshop 10 April 9:00-17:00` (title + date + time range)
 * 
 * Multiple events can be separated by newlines or semicolons.
 */

import { EventFormData } from '../types';

// Month names mapping (full names and abbreviations)
const MONTHS: { [key: string]: number } = {
  'january': 1, 'jan': 1,
  'february': 2, 'feb': 2,
  'march': 3, 'mar': 3,
  'april': 4, 'apr': 4,
  'may': 5,
  'june': 6, 'jun': 6,
  'july': 7, 'jul': 7,
  'august': 8, 'aug': 8,
  'september': 9, 'sep': 9, 'sept': 9,
  'october': 10, 'oct': 10,
  'november': 11, 'nov': 11,
  'december': 12, 'dec': 12
};

/**
 * Parse a date string (e.g., "March 6", "6 March", "2025-03-06")
 * Returns a Date object or null if parsing fails
 */
const parseDate = (dateStr: string): Date | null => {
  const currentYear = new Date().getFullYear();
  const lowerStr = dateStr.toLowerCase().trim();

  // Try YYYY-MM-DD format first
  const isoMatch = lowerStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }

  // Try "Month Day" or "Day Month" format
  const monthMatch = lowerStr.match(/([a-z]+)\s*(\d{1,2})/) || 
                     lowerStr.match(/(\d{1,2})\s*([a-z]+)/);
  
  if (monthMatch) {
    const part1 = monthMatch[1];
    const part2 = parseInt(monthMatch[2]);
    
    // Determine which part is the month
    let monthNum: number;
    let dayNum: number;
    
    if (MONTHS[part1]) {
      monthNum = MONTHS[part1];
      dayNum = part2;
    } else if (MONTHS[part2.toString()]) {
      monthNum = MONTHS[part2.toString()];
      dayNum = part1;
    } else {
      return null;
    }

    // Validate day and month
    if (dayNum < 1 || dayNum > 31 || monthNum < 1 || monthNum > 12) {
      return null;
    }

    return new Date(currentYear, monthNum - 1, dayNum);
  }

  return null;
};

/**
 * Parse a time string (e.g., "14:00", "2pm", "14:00-16:00")
 * Returns { start: string, end: string } or null if parsing fails
 */
const parseTime = (timeStr: string): { start: string; end: string } | null => {
  if (!timeStr) return null;

  const lowerStr = timeStr.toLowerCase().trim();
  
  // Check for time range: "14:00-16:00" or "2pm-4pm"
  const rangeMatch = lowerStr.match(/(\d{1,2}[:.]?\d*?\s*[ap]?m?)\s*[-–to]+\s*(\d{1,2}[:.]?\d*?\s*[ap]?m?)/i);
  
  if (rangeMatch) {
    const startTime = parseTimeComponent(rangeMatch[1]);
    const endTime = parseTimeComponent(rangeMatch[2]);
    
    if (startTime && endTime) {
      return { start: startTime, end: endTime };
    }
  }

  // Single time: "at 2pm", "14:00"
  const singleMatch = lowerStr.match(/(?:at\s*)?(\d{1,2}[:.]?\d*?\s*[ap]?m?)/i);
  if (singleMatch) {
    const startTime = parseTimeComponent(singleMatch[1]);
    if (startTime) {
      // Default to 1 hour duration
      const endDate = new Date(startTime);
      endDate.setHours(endDate.getHours() + 1);
      return {
        start: startTime.toISOString(),
        end: endDate.toISOString()
      };
    }
  }

  return null;
};

/**
 * Parse a single time component (e.g., "2pm", "14:00")
 */
const parseTimeComponent = (timeStr: string): Date | null => {
  const lowerStr = timeStr.toLowerCase().trim();
  
  // Handle "2pm", "2 pm", "2:30pm" formats
  const ampmMatch = lowerStr.match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])m$/);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1]);
    const minutes = ampmMatch[2] ? parseInt(ampmMatch[2]) : 0;
    const period = ampmMatch[3];
    
    // Convert to 24-hour format
    if (period === 'p' && hours !== 12) {
      hours += 12;
    } else if (period === 'a' && hours === 12) {
      hours = 0;
    }
    
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  // Handle "14:00" format (24-hour)
  const hour24Match = lowerStr.match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (hour24Match) {
    const hours = parseInt(hour24Match[1]);
    const minutes = hour24Match[2] ? parseInt(hour24Match[2]) : 0;
    
    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);
      return date;
    }
  }

  return null;
};

/**
 * Parse event input and return event data
 * @param input - Natural language event description
 * @returns Event data or null if parsing fails
 */
export const parseEvent = (input: string): { event: EventFormData; error?: string } | null => {
  const trimmedInput = input.trim();
  if (!trimmedInput) return null;

  // Remove common time indicator words
  let processed = trimmedInput.replace(/at\s+/gi, '');
  
  // Try to extract time range first
  let timeData = parseTime(processed);
  
  // If no time range found, look for "at X:XX" pattern
  if (!timeData) {
    const atMatch = processed.match(/at\s+(\d{1,2}[:.]?\d*?\s*[ap]?m?)/i);
    if (atMatch) {
      const time = parseTime(atMatch[1]);
      if (time) {
        timeData = time;
        processed = processed.replace(/at\s+\d{1,2}[:.]?\d*?\s*[ap]?m?/i, '');
      }
    }
  }

  // Remove time range from input if found
  if (timeData) {
    processed = processed.replace(/(\d{1,2}[:.]?\d*?\s*[ap]?m?)\s*[-–to]+\s*(\d{1,2}[:.]?\d*?\s*[ap]?m?)/i, '');
    processed = processed.replace(/at\s+\d{1,2}[:.]?\d*?\s*[ap]?m?/i, '');
  }

  // Try to extract date
  let date: Date | null = null;
  
  // Try month name + day pattern
  const monthDayMatch = processed.match(/([a-z]+)\s+(\d{1,2})/i);
  if (monthDayMatch) {
    const monthStr = monthDayMatch[1].toLowerCase();
    const dayNum = parseInt(monthDayMatch[2]);
    
    if (MONTHS[monthStr]) {
      const currentYear = new Date().getFullYear();
      date = new Date(currentYear, MONTHS[monthStr] - 1, dayNum);
    }
  }
  
  // Try day + month name pattern
  if (!date) {
    const dayMonthMatch = processed.match(/(\d{1,2})\s+([a-z]+)/i);
    if (dayMonthMatch) {
      const dayNum = parseInt(dayMonthMatch[1]);
      const monthStr = dayMonthMatch[2].toLowerCase();
      
      if (MONTHS[monthStr]) {
        const currentYear = new Date().getFullYear();
        date = new Date(currentYear, MONTHS[monthStr] - 1, dayNum);
      }
    }
  }

  // Remove date from input if found
  if (date) {
    processed = processed.replace(/([a-z]+)\s+(\d{1,2})/i, '');
    processed = processed.replace(/(\d{1,2})\s+([a-z]+)/i, '');
  }

  // What remains is the title
  const title = processed.trim();
  
  if (!title) {
    return { event: { title: 'Untitled Event', start: '', end: '', allDay: false }, error: 'No title found' };
  }

  // Build event data
  const eventData: EventFormData = {
    title,
    start: '',
    end: '',
    allDay: !timeData
  };

  if (date) {
    if (timeData) {
      // Both date and time specified
      const startDate = new Date(timeData.start);
      startDate.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      eventData.start = startDate.toISOString();
      
      const endDate = new Date(timeData.end);
      endDate.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      eventData.end = endDate.toISOString();
    } else {
      // Only date specified (all-day event)
      eventData.start = date.toISOString().split('T')[0];
      eventData.end = date.toISOString().split('T')[0];
    }
  } else if (timeData) {
    // Only time specified (use today's date)
    eventData.start = timeData.start;
    eventData.end = timeData.end;
  } else {
    // No date or time - invalid event
    return null;
  }

  return { event: eventData };
};

/**
 * Parse multiple events from a single input string
 * Events can be separated by newlines or semicolons
 * @param input - Multi-line input with event descriptions
 * @returns Array of parsed events with success/error status
 */
export const parseMultipleEvents = (
  input: string
): Array<{ event: EventFormData; error?: string } | null> => {
  // Split by newlines or semicolons
  const lines = input.split(/[\n;]+/);
  
  return lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return null;
    return parseEvent(trimmed);
  }).filter(Boolean) as Array<{ event: EventFormData; error?: string } | null>;
};
