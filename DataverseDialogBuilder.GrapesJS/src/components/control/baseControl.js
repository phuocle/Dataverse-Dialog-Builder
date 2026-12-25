import Helper from '../../helper';
import * as Crm from '../../crm';

export function buildRowsAdded(rows) {
    const count = Number(rows);
    if (!Number.isFinite(count) || count <= 1) return '';
    return '<row />'.repeat(count - 1);
}

export function getViewIdsXml(viewids) {
    if (Helper.isEmpty(viewids)) return '';
    const arr = String(viewids).split(',').filter(Boolean);
    if (arr.length > 1) {
        return `<ViewIds>${Helper.escapeXml(arr.join(','))}</ViewIds>`;
    }
    return '';
}

export function getViewIdXml(viewids) {
    if (Helper.isEmpty(viewids)) return '<ViewId></ViewId>';
    const arr = String(viewids).split(',').filter(Boolean);
    return `<ViewId>${Helper.escapeXml(arr[0] ?? '')}</ViewId>`;
}

export async function resolveViewNames(entityLogicalName, viewidsCsv) {
    if (Helper.isEmpty(entityLogicalName) || Helper.isEmpty(viewidsCsv)) return '';
    const viewids = String(viewidsCsv).split(',').filter(Boolean);
    if (viewids.length === 0) return '';
    const names = await Promise.all(viewids.map((id) => Crm.GetViewName(entityLogicalName, id)));
    return names.join(';');
}

export function setTraitText(model, traitName, text) {
    const trait = model?.getTrait?.(traitName);
    if (!trait) return;
    if (typeof trait.set === 'function') {
        trait.set('text', text);
    } else if (trait.attributes) {
        trait.attributes.text = text;
    }
}
