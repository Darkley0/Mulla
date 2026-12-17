import {NoteGroup, NoteItem} from '../types';

const now = Date.now();
const hour = 3600 * 1000;

export const INITIAL_GROUPS: NoteGroup[] = [
  {
    id: 'grp-study',
    name: 'Study Group',
    arabicName: 'مجموعة الدراسة',
    description: 'Lectures, exam schedules, study summaries, and shared class notes.',
    color: 'emerald',
    icon: 'book',
    createdAt: now - 72 * hour,
  },
  {
    id: 'grp-programming',
    name: 'Programming Group',
    arabicName: 'مجموعة البرمجة',
    description: 'Architecture sketches, sprint tasks, code snippets, and project budgets.',
    color: 'cobalt',
    icon: 'code',
    createdAt: now - 48 * hour,
  },
  {
    id: 'grp-family',
    name: 'Family Group',
    arabicName: 'مجموعة العائلة',
    description: 'Household expenses, grocery lists, family gatherings, and reminders.',
    color: 'gold',
    icon: 'users',
    createdAt: now - 24 * hour,
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-welcome-study',
    title: 'Weekly Study & Exam Tracker',
    groupIds: ['grp-study'],
    pinned: true,
    dir: 'ltr',
    createdAt: now - 10 * hour,
    updatedAt: now - 2 * hour,
    blocks: [
      {
        id: 'blk-1',
        type: 'text',
        dir: 'ltr',
        html: '<h2>Study Group Focus Areas</h2><p>Welcome to <strong>Mulla smael</strong>. Use rich text sections like this one for structured study outlines, key definitions, and checklists—then distribute your note to any group.</p><ul><li>Review Chapter 4 Algorithms &amp; Complexity</li><li>Share summary sheet with the Study Group before Thursday</li></ul>',
      },
      {
        id: 'blk-2',
        type: 'table',
        title: 'Study Hours & Progress Sheet',
        hasHeader: true,
        rows: [
          ['Subject', 'Target Hrs', 'Completed', 'Remaining'],
          ['Data Structures', '10', '8', '=B2-C2'],
          ['Database Systems', '8', '6', '=B3-C3'],
          ['Mobile Engineering', '12', '9', '=B4-C4'],
          ['Total', '=SUM(B2:B4)', '=SUM(C2:C4)', '=SUM(D2:D4)'],
        ],
      },
    ],
  },
  {
    id: 'note-programming-arch',
    title: 'App Architecture & Sprint Plan',
    groupIds: ['grp-programming', 'grp-study'],
    pinned: false,
    dir: 'ltr',
    createdAt: now - 6 * hour,
    updatedAt: now - 1 * hour,
    blocks: [
      {
        id: 'blk-3',
        type: 'text',
        dir: 'ltr',
        html: '<h2>Mobile Release Checklist</h2><p>This note is distributed to both the <strong>Programming Group</strong> and <strong>Study Group</strong>. Tap <em>Distribute</em> at the top to customize groups or share directly.</p><ol><li>Finalize offline storage engine</li><li>Test touch canvas on Android tablets and phones</li><li>Export table metrics to CSV</li></ol>',
      },
      {
        id: 'blk-4',
        type: 'table',
        title: 'Sprint Task Estimates',
        hasHeader: true,
        rows: [
          ['Module', 'Tasks', 'Done', 'Rate %'],
          ['Text Editor', '5', '5', '=C2/B2*100'],
          ['Smart Tables', '4', '4', '=C3/B3*100'],
          ['Sketch Canvas', '6', '5', '=C4/B4*100'],
        ],
      },
    ],
  },
  {
    id: 'note-family-ar',
    title: 'تنظيم ميزانية العائلة والمستلزمات',
    groupIds: ['grp-family'],
    pinned: false,
    dir: 'rtl',
    createdAt: now - 5 * hour,
    updatedAt: now - 30 * 60 * 1000,
    blocks: [
      {
        id: 'blk-5',
        type: 'text',
        dir: 'rtl',
        html: '<h2>قائمة احتياجات الأسبوع</h2><p>ملاحظة عربية بالكامل تدعم الكتابة من اليمين إلى اليسار مع جدول تلقائي لحساب التكاليف ومشاركتها مع <strong>مجموعة العائلة</strong>.</p><ul><li>مستلزمات المنزل الأساسية</li><li>ترتيب موعد الاجتماع العائلي يوم الجمعة</li></ul>',
      },
      {
        id: 'blk-6',
        type: 'table',
        title: 'جدول المصروفات الأسبوعية',
        hasHeader: true,
        rows: [
          ['البند', 'الكمية', 'السعر', 'الإجمالي'],
          ['مواد غذائية', '3', '45', '=B2*C2'],
          ['فواكه وخضار', '2', '30', '=B3*C3'],
          ['مستلزمات دراسية', '4', '15', '=B4*C4'],
          ['المجموع الكلي', '-', '-', '=SUM(D2:D4)'],
        ],
      },
    ],
  },
];
