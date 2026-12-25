import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';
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

export const hiddenTrait = (name, label) => ({
    type: 'text-readonly',
    name,
    ...(label ? { label } : {}),
    attributes: { style: Const.DisplayNone },
});

export const buttonTrait = (name, label, text, command) => ({
    type: 'button',
    name,
    label,
    text,
    full: true,
    command,
});

export const checkboxTrait = (name, label, defaultValue = '0') => ({
    type: 'checkbox',
    name,
    label,
    valueTrue: '1',
    valueFalse: '0',
    default: defaultValue,
});

export const labelTrait = () => ({
    type: 'text',
    name: 'label',
    label: 'Label',
    default: '???',
});

export const rowsTrait = (defaultValue = '5') => ({
    type: 'number',
    name: 'rows',
    label: 'Rows (*)',
    default: defaultValue,
});

export const paramSelectTrait = (name, label) => ({
    type: 'select',
    name,
    label,
});

export const baseControlTraits = (typeValue) => [
    hiddenTrait('id', 'Id'),
    hiddenTrait('uniqueid', 'UniqueId'),
    { type: 'text-readonly', name: 'type', label: 'Type', value: typeValue },
    { type: 'text', name: 'logicalname', label: 'Logical Name (*)', attributes: { id: 'DDBLowercase' } },
];

export const visibleTrait = () => checkboxTrait('visible', 'Visible', '1');

export const standardFlagTraits = () => [
    checkboxTrait('required', 'Required', '0'),
    checkboxTrait('disabled', 'Disabled', '0'),
    visibleTrait(),
];

export function ensureControlIds(model) {
    const attr = model.getAttributes();
    if (Helper.isEmpty(attr.id)) {
        model.addAttributes({
            id: uuidv4().toUpperCase(),
            uniqueid: uuidv4().toUpperCase(),
        });
    }
}

export function listenAttributes(model, attrs, handler) {
    attrs.forEach((name) => {
        model.listenTo(model, `change:attributes:${name}`, handler);
    });
}

export function buildControlRowXml(editor, attr, {
    classid,
    label = attr.label,
    rowspan,
    auto = false,
    controlAttrs = '',
    parameters = '',
    addExtraRows = false,
}) {
    const rowspanAttr = rowspan !== undefined ? ` rowspan='${rowspan}'` : '';
    const autoAttr = auto ? ` auto='true'` : '';
    const extraAttrs = controlAttrs ? ` ${controlAttrs}` : '';
    const idAttr = Helper.escapeXml(Helper.toString(attr.logicalname));
    const labelDesc = label === '' ? '' : Helper.escapeXml(Helper.UndefinedToEmpty(label));
    const controlTag = parameters
        ? `<control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${idAttr}' classid='${classid}'${extraAttrs} isunbound='true'><parameters>${parameters}</parameters></control>`
        : `<control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${idAttr}' classid='${classid}'${extraAttrs} isunbound='true' />`;
    const rowsAdded = addExtraRows ? buildRowsAdded(attr.rows) : '';
    return `<row><cell id='{${Helper.toGuidWithDefaultNewGuid(attr.id)}}' visible='${Helper.toTrueFalse(attr.visible)}'${rowspanAttr}${autoAttr}><labels><label description='${labelDesc}' languagecode='${Helper.getLanguageCode(editor)}' /></labels>${controlTag}</cell></row>${rowsAdded}`;
}

export function renderStandardControl(editor, model, {
    isError,
    controlText,
    showFlags = false,
    useRowsClass = false,
    fixedLabel,
    supportPcf = false,
}) {
    const attr = model.getAttributes();
    const errorClass = isError(attr) ? 'BackgroundRed' : '';
    const visibleClass = attr.visible !== '1' ? 'Visibled' : '';
    const rowsClass = useRowsClass ? Helper.getRowsClass(attr.rows) : '';
    const requiredText = showFlags && attr.required === '1' ? Const.Required : '';
    const disabledIcon = showFlags && attr.disabled === '1' ? Const.IconLock : '';

    if (supportPcf && !Helper.isEmpty(attr.pcf_name)) {
        setTraitText(model, 'button_pcf', attr.pcf_name);
    }

    model.onAll((comp) => {
        const compEl = comp.view?.el;
        if (!compEl) return;
        if (compEl.classList.contains('DDBControlLabel')) {
            comp.setClass(`DDBControlLabel ${errorClass} ${visibleClass}`);
            if (fixedLabel !== undefined) {
                compEl.innerHTML = `${fixedLabel} ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
            } else {
                const prefix = showFlags ? `${disabledIcon} ` : '';
                const suffix = showFlags ? ` ${requiredText}` : '';
                compEl.innerHTML = `${prefix}${Helper.escapeHtml(attr.label ?? '')}${suffix} ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
            }
        }
        if (compEl.classList.contains('DDBControlControl')) {
            if (useRowsClass) {
                comp.setClass(`DDBControlControl ${rowsClass}`);
            }
            const baseText = typeof controlText === 'function' ? controlText(attr) : controlText;
            const pcfBadge = supportPcf && !Helper.isEmpty(attr.pcf_name) ? ` [PCF: ${attr.pcf_name}]` : '';
            compEl.textContent = `${baseText}${pcfBadge}`;
        }
    });
}

export function createControlComponent(editor, {
    type,
    className,
    name,
    traits,
    draggable = '.DDBSection',
    copyable = true,
    supportPcf = false,
    watchAttrs = [],
    changeHandlerName = 'changedControl',
    callOnInit = false,
    init,
    methods = {},
    toFormXml,
    render,
    onRender,
}) {
    const finalTraits = supportPcf
        ? [
            ...traits,
            hiddenTrait('pcf_name'),
            hiddenTrait('pcf_config'),
            buttonTrait('button_pcf', 'PCF Control', 'Configure PCF', 'trait_button_configure_pcf'),
        ]
        : traits;

    const finalWatchAttrs = supportPcf ? [...watchAttrs, 'pcf_name', 'pcf_config'] : watchAttrs;

    const model = {
        defaults: {
            name,
            classes: [className],
            copyable,
            badgable: false,
            highlightable: false,
            hoverable: false,
            draggable,
            droppable: false,
            traits: finalTraits,
        },
        init: init || function defaultInit() {
            ensureControlIds(this);
            listenAttributes(this, finalWatchAttrs, this[changeHandlerName]);
            if (callOnInit) {
                this[changeHandlerName]();
            }
        },
        [changeHandlerName]() {
            this?.view?.render();
        },
        ...methods,
    };

    if (toFormXml) {
        model.toFormXml = function () {
            return toFormXml.call(this, this.getAttributes(), this);
        };
    }

    const view = {
        onRender: onRender || function ({ model: m }) {
            renderStandardControl(editor, m, { ...render, supportPcf });
            return this;
        },
    };

    return {
        type,
        methods: {
            isComponent: (el) => {
                if (el?.classList?.contains(className)) {
                    return { type };
                }
                return false;
            },
            model,
            view,
        },
    };
}
