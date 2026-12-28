export const INSPECTOR_JOB_OVERRIDES = [
  {
    id: 'insp_hg_716magnoliahillroadlot682',
    addrKey: '716magnoliahillroadlot682',
    propertyAddress: '716 Magnolia Hill Road, Lot 682',
    cityStateZip: 'Cartersville, GA 30120',
    clientName: 'Tanner Mazanetz',
    clientEmail: 'tanner.mazanetz@gmail.com',
    clientPhone: '(678) 836-5515',
    inspectionDate: '2026-12-28',
    inspectionTime: '11:00 AM',
    subdivisionLot: 'The Stiles • Lot 682',
    builderName: 'Smith Douglas Homes',
    foundationType: 'Slab',
    inspectionFee: 450,
    dueDiligenceDays: 0,
    servicesOrdered: ['pre_drywall', 'infrared_thermal'],
    paymentStatus: 'paid',
    status: 'active',
    notesAppend: 'Directions / GPS: The Stiles - Smith Douglas, 105 Hadley Way, Cartersville, GA 30120 • Rescheduled from 2026-12-14',
  },
];

function normalizeBaseAddr(addr) {
  return String(addr || '').split(',')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function applyInspectorJobOverrides(
  activeByAddr,
  canceledSet,
  overrides = INSPECTOR_JOB_OVERRIDES
) {
  for (const ov of overrides || []) {
    if (!ov || !ov.propertyAddress) continue;
    const baseKey = normalizeBaseAddr(ov.propertyAddress);
    if (!baseKey) continue;

    let targetKey = activeByAddr.has(baseKey) ? baseKey : null;
    if (!targetKey) {
      for (const [k, existingVal] of activeByAddr.entries()) {
        if (
          (ov.id && existingVal?.id === ov.id) ||
          (ov.addrKey && existingVal?.addrKey === ov.addrKey)
        ) {
          targetKey = k;
          break;
        }
      }
    }

    const existing = targetKey ? activeByAddr.get(targetKey) : null;
    const { notesAppend, ...ovFields } = ov;
    const cleanOvFields = Object.fromEntries(
      Object.entries(ovFields).filter(([, v]) => v !== '' && v !== undefined)
    );

    const existingDate = String(existing?.inspectionDate || '');
    const ovDate = String(ov.inspectionDate || '');
    const keepExistingSchedule = Boolean(existingDate && ovDate && existingDate > ovDate);

    const merged = {
      ...(existing || {}),
      ...cleanOvFields,
      ...(existing?.reportId && !cleanOvFields.reportId ? { reportId: existing.reportId } : {}),
      ...(keepExistingSchedule
        ? {
            inspectionDate: existing.inspectionDate,
            inspectionTime: existing.inspectionTime || cleanOvFields.inspectionTime,
          }
        : {}),
    };

    delete merged.notesAppend;

    if (notesAppend) {
      const currentNotes = String(merged.dueDiligenceNotes || '').trim();
      const needle = notesAppend.includes('105 Hadley Way') ? '105 Hadley Way' : notesAppend;
      if (!currentNotes.toLowerCase().includes(needle.toLowerCase())) {
        merged.dueDiligenceNotes = currentNotes ? `${currentNotes} • ${notesAppend}` : notesAppend;
      }
    }

    if (merged.id && canceledSet && ov.canceled !== true) {
      canceledSet.delete(merged.id);
    }

    activeByAddr.set(targetKey || baseKey, merged);
  }
}
