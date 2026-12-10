export interface CentralizedTableStructure {
  id: string;
  name: string;
  defaultCapacity: number;
  description: string;
  html: string;
}

export interface TrialTableItem {
  tableName: string;
  tableId: string;
  bookedUsers: string[];
  capacityFilled: number;
  capacityMax: number;
  tableStructureId: string;
  tableStructureHtml: string;
}

export const CENTRALIZED_TABLE_STRUCTURES: CentralizedTableStructure[] = [
  {
    id: 'struct-mahjong-4',
    name: '4-Seat Mahjong Square',
    defaultCapacity: 4,
    description: 'Classic 4-wind square table (N/E/S/W).',
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;">
  <div style="padding:4px 12px;border-radius:6px;border:1px solid currentColor;font-size:11px;font-weight:600;">North</div>
  <div style="display:flex;align-items:center;gap:12px;">
    <div style="padding:6px 10px;border-radius:6px;border:1px solid currentColor;font-size:11px;font-weight:600;">West</div>
    <div style="width:88px;height:56px;border-radius:10px;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">4-Seat</div>
    <div style="padding:6px 10px;border-radius:6px;border:1px solid currentColor;font-size:11px;font-weight:600;">East</div>
  </div>
  <div style="padding:4px 12px;border-radius:6px;border:1px solid currentColor;font-size:11px;font-weight:600;">South</div>
</div>`,
  },
  {
    id: 'struct-lounge-6',
    name: '6-Seat Lounge Oval',
    defaultCapacity: 6,
    description: 'Oval social table for 6 players.',
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;">
  <div style="display:flex;gap:10px;">
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S1</span>
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S2</span>
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S3</span>
  </div>
  <div style="width:140px;height:48px;border-radius:999px;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">6-Seat Oval</div>
  <div style="display:flex;gap:10px;">
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S4</span>
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S5</span>
    <span style="padding:3px 8px;border-radius:999px;border:1px solid currentColor;font-size:10px;">S6</span>
  </div>
</div>`,
  },
  {
    id: 'struct-event-12',
    name: '12-Seat Event Banquet',
    defaultCapacity: 12,
    description: 'Large 12-player workshop or tournament table.',
    html: `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;">
  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">1</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">2</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">3</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">4</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">5</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">6</span>
  </div>
  <div style="width:176px;height:42px;border-radius:8px;border:2px solid currentColor;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">12-Seat Banquet</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">7</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">8</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">9</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">10</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">11</span>
    <span style="padding:2px 6px;border-radius:4px;border:1px solid currentColor;font-size:10px;">12</span>
  </div>
</div>`,
  },
];

export const INITIAL_TRIAL_TABLES: TrialTableItem[] = [
  {
    tableName: 'Banquet Hall A',
    tableId: 'TRIAL-001',
    bookedUsers: [],
    capacityFilled: 0,
    capacityMax: 12,
    tableStructureId: 'struct-event-12',
    tableStructureHtml: CENTRALIZED_TABLE_STRUCTURES[2].html,
  },
  {
    tableName: 'Jade Square 01',
    tableId: 'TRIAL-002',
    bookedUsers: ['Wei Lin', 'Mei Tan'],
    capacityFilled: 2,
    capacityMax: 4,
    tableStructureId: 'struct-mahjong-4',
    tableStructureHtml: CENTRALIZED_TABLE_STRUCTURES[0].html,
  },
  {
    tableName: 'Lounge Oval 01',
    tableId: 'TRIAL-003',
    bookedUsers: ['Arjun R.'],
    capacityFilled: 1,
    capacityMax: 6,
    tableStructureId: 'struct-lounge-6',
    tableStructureHtml: CENTRALIZED_TABLE_STRUCTURES[1].html,
  },
];
