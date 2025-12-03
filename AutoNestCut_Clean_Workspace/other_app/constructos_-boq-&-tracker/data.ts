import { BoqData, TrackerItem } from './types';

export const BOQ_DATA: BoqData = {
    "BWB": [
        {"type": "Door-Glazed", "subtype": "D-03", "qty": 1, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Glazed", "subtype": "D-04", "qty": 1, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Glazed", "subtype": "D-05", "qty": 1, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Glazed", "subtype": "D-06", "qty": 2, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Glazed", "subtype": "D-07", "qty": 1, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Glazed", "subtype": "D-08", "qty": 1, "desc": "Double leaf glazed aluminum framed door, 32 dB acoustic rated..."},
        {"type": "Door-Metal", "subtype": "D-01", "qty": 1, "desc": "Double leaf hollow metal door, Type 1..."},
        {"type": "Door-Metal", "subtype": "D-02", "qty": 1, "desc": "Double leaf hollow metal door, Type 3..."},
        {"type": "Door-Wooden", "subtype": "D-1", "qty": 3, "desc": "Najdi design wood door, solid, Fire Rated 1hr, acoustic 45dB..."},
        {"type": "Door-Wooden", "subtype": "D-2", "qty": 1, "desc": "Najdi design wood door, solid, Fire Rated 1hr, acoustic 45dB..."},
        {"type": "Door-Wooden", "subtype": "D-5", "qty": 6, "desc": "Najdi design wood door, solid, acoustic 45dB..."},
        {"type": "Window-Fixed Glazed", "subtype": "W-01", "qty": 1, "desc": "Aluminum fixed glazed window, clear glass..."},
        {"type": "Window-Fixed Glazed", "subtype": "W-02", "qty": 23, "desc": "Aluminum fixed glazed window, clear glass..."},
        {"type": "Window-Hinged Glazed", "subtype": "W-08", "qty": 58, "desc": "Aluminum hinged glazed window, 1100x2100mm..."},
        {"type": "Window-Hinged Glazed", "subtype": "W-10", "qty": 76, "desc": "Aluminum hinged glazed window, 1200x1800mm..."},
        {"type": "Window-Decorative Wooden", "subtype": "W-12", "qty": 27, "desc": "Fixed glazed window with solid wood leaves, Najdi pattern, 1500x2200mm..."},
        {"type": "Frameless Glazing", "subtype": "FGP-1", "qty": 1, "desc": "Frameless glass partition, 32dB acoustic rated, single leaf door..."},
        {"type": "Opening-Furjat", "subtype": "OP-1", "qty": 561, "desc": "Structural opening 'Furjat', dimensions vary greatly..."}
    ],
    "KSU": [
        {"type": "Door-Wooden", "subtype": "WDO-A", "qty": 3, "desc": "Najdi design wood door, 90 min fire rated..."},
        {"type": "Door-Wooden", "subtype": "WDO-B", "qty": 150, "desc": "Najdi design wood door, 45 min fire rated..."},
        {"type": "Door-Metal", "subtype": "MDO-A", "qty": 100, "desc": "Hollow metal door, 90 min fire rated, single leaf..."},
        {"type": "Door-Glazed", "subtype": "GDO-A", "qty": 100, "desc": "Glazed aluminum door, single leaf, custom graphics..."},
        {"type": "Window-Glazed", "subtype": "W-A", "qty": 130, "desc": "Insulated Glazed Unit (IGU) window, fixed/operable..."},
        {"type": "Window-Glazed", "subtype": "W-M", "qty": 498, "desc": "Various other Glazed Window types..."},
        {"type": "Opening-Furjat", "subtype": "OP-Raw", "qty": 801, "desc": "Raw structural opening 'Furjat', various sizes..."},
        {"type": "Opening-Furjat", "subtype": "OP-Recessed", "qty": 510, "desc": "Recessed Furjat opening..."},
        {"type": "Misc-Shutters/Screens", "subtype": "RS-13", "qty": 10, "desc": "Aluminum Roller Shutter, 3130x2400mm..."}
    ]
};

// Simplified map for Summary Logic (Targets vs Actuals)
// In a real app, this might come from a contract DB.
export const SUMMARY_TARGETS: any = {
    'BWB': {
        'Door-Glazed': 60, // Target (Summary Qty)
        'Door-Metal': 35,
        'Door-Wooden': 90,
        'Window-Fixed Glazed': 153,
        'Window-Hinged Glazed': 140,
        'Window-Decorative Wooden': 39,
        'Frameless Glazing': 3,
        'Opening-Furjat': 561
    },
    'KSU': {
        'Door-Wooden': 552,
        'Door-Metal': 196,
        'Door-Glazed': 390,
        'Window-Glazed': 985,
        'Opening-Furjat': 1851,
        'Misc-Shutters/Screens': 12
    }
};


export const INITIAL_TRACKER_ITEMS: TrackerItem[] = [
    { id: 'BWB-GD-01', building: 'BWB', category: 'Glazed Doors', description: 'Glazed Doors (Alu Frame), EXT types, Acoustic Rated', totalQty: 60, subcontractor: 'SubCo-Glass',
      designApproval: { status: 'Approved by MC', date: '2023-10-15' }, materialStatus: { status: 'In Progress', date: '2023-10-20' }, fabrication: { status: 'Not Started', date: '' }, delivery: { status: 'Not Started', date: '' }, installation: { status: 'Not Started', date: '' }, handover: { status: 'Not Started', date: '' }, notes: 'Sample acoustic test pending.' },
    { id: 'BWB-MD-01', building: 'BWB', category: 'Metal Doors', description: 'Various Hollow Metal Doors (Type 1, 3, 6, etc.)', totalQty: 35, subcontractor: 'SubCo-Metal',
      designApproval: { status: 'Submitted to MC', date: '2023-10-18' }, materialStatus: { status: 'Pending Submission', date: '' }, fabrication: { status: 'Not Started', date: '' }, delivery: { status: 'Not Started', date: '' }, installation: { status: 'Not Started', date: '' }, handover: { status: 'Not Started', date: '' }, notes: '' },
    { id: 'KSU-WD-01', building: 'KSU', category: 'Wooden Doors', description: 'Najdi Solid Wood Doors (Fire/Acoustic Rated)', totalQty: 552, subcontractor: 'SubCo-Wood',
      designApproval: { status: 'Issue / RFI', date: '2023-10-12' }, materialStatus: { status: 'On Hold', date: '' }, fabrication: { status: 'Not Started', date: '' }, delivery: { status: 'Not Started', date: '' }, installation: { status: 'Not Started', date: '' }, handover: { status: 'Not Started', date: '' }, notes: 'RFI #045 regarding Fire Rating specs.' },
    { id: 'KSU-SF-01', building: 'KSU', category: 'Special Furjat', description: 'Opening, Recessed, Glazed, Operable Furjat', totalQty: 1851, subcontractor: 'SubCo-Civil',
      designApproval: { status: 'Approved by MC', date: '2023-09-01' }, materialStatus: { status: 'Completed', date: '2023-09-20' }, fabrication: { status: 'In Progress', date: '2023-10-01' }, delivery: { status: 'In Progress', date: '2023-10-25' }, installation: { status: 'Not Started', date: '' }, handover: { status: 'Not Started', date: '' }, notes: 'Huge volume, phased delivery required.' }
];