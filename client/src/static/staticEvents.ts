/**
 * Static Events Data
 * 
 * This file contains static read-only events for:
 * - Chinese National Holidays (2025-2026)
 * - CUHK-Shenzhen Academic Calendar (2025-2026)
 * 
 * These events are always visible, cannot be edited or deleted,
 * and have distinct background colors (orange for holidays, teal for academic).
 */

import { StaticEvent } from '../types';

/**
 * Chinese National Holidays 2025-2026
 * Orange background color
 */
export const chineseHolidays: StaticEvent[] = [
  // 2025
  {
    id: 'holiday-2025-spring-festival',
    title: 'Spring Festival (春节)',
    start: '2025-01-29',
    end: '2025-02-04',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316' // Orange
  },
  {
    id: 'holiday-2025-qingming',
    title: 'Qingming Festival (清明节)',
    start: '2025-04-04',
    end: '2025-04-06',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2025-labour-day',
    title: 'Labour Day (劳动节)',
    start: '2025-05-01',
    end: '2025-05-03',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2025-dragon-boat',
    title: 'Dragon Boat Festival (端午节)',
    start: '2025-06-02',
    end: '2025-06-04',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2025-mid-autumn',
    title: 'Mid-Autumn Festival (中秋节)',
    start: '2025-10-06',
    end: '2025-10-07',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2025-national-day',
    title: 'National Day Holiday (国庆节)',
    start: '2025-10-01',
    end: '2025-10-07',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  // 2026
  {
    id: 'holiday-2026-spring-festival',
    title: 'Spring Festival (春节)',
    start: '2026-02-17',
    end: '2026-02-22',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2026-qingming',
    title: 'Qingming Festival (清明节)',
    start: '2026-04-04',
    end: '2026-04-06',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2026-labour-day',
    title: 'Labour Day (劳动节)',
    start: '2026-05-01',
    end: '2026-05-03',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  },
  {
    id: 'holiday-2026-national-day',
    title: 'National Day Holiday (国庆节)',
    start: '2026-10-01',
    end: '2026-10-07',
    allDay: true,
    type: 'holiday',
    display: 'background',
    backgroundColor: '#f97316'
  }
];

/**
 * CUHK-Shenzhen Academic Calendar 2025-2026
 * Teal background color
 */
export const academicCalendar: StaticEvent[] = [
  // Academic Year 2025-2026
  {
    id: 'academic-2025-2026-term1-start',
    title: 'Term 1 Starts (第一学期开学)',
    start: '2025-09-01',
    end: '2025-09-01',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6' // Teal
  },
  {
    id: 'academic-2025-2026-add-drop',
    title: 'Add/Drop Period (加退选课)',
    start: '2025-09-01',
    end: '2025-09-15',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  },
  {
    id: 'academic-2025-2026-mid-term',
    title: 'Mid-Term Examinations (期中考试)',
    start: '2025-11-01',
    end: '2025-11-15',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  },
  {
    id: 'academic-2025-2026-term1-end',
    title: 'Term 1 Ends (第一学期结束)',
    start: '2025-12-20',
    end: '2025-12-20',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  },
  {
    id: 'academic-2025-2026-finals',
    title: 'Final Examinations (期末考试)',
    start: '2025-12-21',
    end: '2026-01-10',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  },
  {
    id: 'academic-2025-2026-graduation',
    title: 'Graduation Ceremony (毕业典礼)',
    start: '2026-01-15',
    end: '2026-01-15',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  },
  {
    id: 'academic-2025-2026-summer-term',
    title: 'Summer Term (夏季学期)',
    start: '2026-06-01',
    end: '2026-07-31',
    allDay: true,
    type: 'academic',
    display: 'background',
    backgroundColor: '#14b8a6'
  }
];

/**
 * All static events (holidays + academic calendar)
 */
export const allStaticEvents: StaticEvent[] = [
  ...chineseHolidays,
  ...academicCalendar
];
