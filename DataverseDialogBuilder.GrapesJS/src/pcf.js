import Helper from './helper';
import * as Crm from './crm';
import { setTraitText } from './components/control/baseControl';

const TEXTBOX_PCF_TYPES = {
    Text: 'SingleLine.Text',
    Email: 'SingleLine.Email',
    URL: 'SingleLine.URL',
    Phone: 'SingleLine.Phone',
    'Ticker Symbol': 'SingleLine.Ticker',
};

const NUMBER_PCF_TYPES = {
    WholeNumber: 'Whole.None',
    DecimalNumber: 'Decimal',
    FloatingPointNumber: 'FP',
    Currency: 'Currency',
};

const DROPDOWN_PCF_TYPES = {
    Duration: 'Whole.Duration',
    Language: 'Whole.Language',
    TimeZone: 'Whole.TimeZone',
};

export function getControlPcfSpec(component) {
    if (!component) return null;
    const type = component.get?.('type') ?? component.attributes?.type;
    const attr = component.getAttributes?.() || {};

    switch (type) {
        case 'ControlTextBoxComponent':
            return { controlType: 'standard', dataType: TEXTBOX_PCF_TYPES[attr.textboxtype] || 'SingleLine.Text', allowAny: false };
        case 'ControlTextAreaComponent':
            return { controlType: 'standard', dataType: 'SingleLine.TextArea', allowAny: false };
        case 'ControlNumberComponent':
            return { controlType: 'standard', dataType: NUMBER_PCF_TYPES[attr.numbertype] || 'Whole.None', allowAny: false };
        case 'ControlDateTimeComponent':
            return { controlType: 'standard', dataType: attr.datetimetype === 'Date' ? 'DateAndTime.DateOnly' : 'DateAndTime.DateAndTime', allowAny: false };
        case 'ControlOptionSetComponent':
            return { controlType: 'standard', dataType: attr.optionsettype === 'MultiSelect OptionSet' ? 'MultiSelectOptionSet' : 'OptionSet', allowAny: false };
        case 'ControlTwoOptionsComponent':
            return { controlType: 'standard', dataType: 'TwoOptions', allowAny: false };
        case 'ControlLookupComponent':
            return { controlType: 'standard', dataType: 'Lookup.Simple', allowAny: false };
        case 'ControlDropDownComponent':
            return { controlType: 'standard', dataType: DROPDOWN_PCF_TYPES[attr.dropdowntype] || 'Whole.None', allowAny: false };
        case 'ControlSubgridComponent':
            return { controlType: 'dataset', dataType: '', allowAny: false };
        case 'ControlCustomPcfComponent':
            return { controlType: '', dataType: '', allowAny: true };
        default:
            return null;
    }
}

export function parsePcfConfig(raw) {
    if (Helper.isEmpty(raw)) return null;
    try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!parsed || typeof parsed !== 'object' || Helper.isEmpty(parsed.name)) return null;
        return {
            name: String(parsed.name),
            formFactors: Array.isArray(parsed.formFactors) && parsed.formFactors.length > 0
                ? parsed.formFactors.map((f) => String(f))
                : ['0', '1', '2'],
            properties: Array.isArray(parsed.properties) ? parsed.properties : [],
        };
    } catch {
        return null;
    }
}

export function serializePcfConfig(config) {
    if (!config || Helper.isEmpty(config.name)) return '';
    return JSON.stringify({
        name: config.name,
        formFactors: config.formFactors?.length ? config.formFactors : ['0', '1', '2'],
        properties: config.properties || [],
    });
}

export function buildPcfControlDescriptionXml(uniqueId, pcfConfig, logicalName = '') {
    const cfg = parsePcfConfig(pcfConfig);
    if (!cfg) return '';
    const esc = (v) => Helper.escapeXml(Helper.toString(v));
    const paramsXml = cfg.properties
        .filter((p) => !Helper.isEmpty(p?.name))
        .map((p) => {
            const propName = esc(p.name);
            const propType = esc(p.type || 'SingleLine.Text');
            const staticAttr = p.mode === 'static' ? ` static='true'` : '';
            const val = p.mode === 'bound' && Helper.isEmpty(p.value) ? logicalName : p.value;
            return `<${propName}${staticAttr} type='${propType}'>${esc(val)}</${propName}>`;
        })
        .join('');
    const parametersBlock = paramsXml ? `<parameters>${paramsXml}</parameters>` : '';
    const customControls = cfg.formFactors
        .map((ff) => `<customControl name='${esc(cfg.name)}' formFactor='${esc(ff)}'>${parametersBlock}</customControl>`)
        .join('');
    return `<controlDescription forControl='{${esc(uniqueId)}}'>${customControls}</controlDescription>`;
}

export function parseControlDescriptionToPcfConfig(controlDescription, logicalName = '') {
    if (!controlDescription) return null;
    const customControls = Helper.toArray(controlDescription.customcontrol);
    if (customControls.length === 0) return null;

    const first = customControls[0];
    const name = first?.$?.name;
    if (Helper.isEmpty(name)) return null;

    const formFactors = customControls
        .map((cc) => String(cc?.$?.formFactor ?? '0'))
        .filter((v, idx, arr) => arr.indexOf(v) === idx);

    const properties = [];
    const params = first.parameters;
    if (params && typeof params === 'object') {
        Object.entries(params).forEach(([propName, propVal]) => {
            if (propName === '$' || propName === '_') return;
            const node = Array.isArray(propVal) ? propVal[0] : propVal;
            const isStatic = String(node?.$?.static).toLowerCase() === 'true';
            const type = node?.$?.type || 'SingleLine.Text';
            const val = typeof node === 'string' ? node : (node?._ ?? '');
            const mode = isStatic
                ? 'static'
                : (logicalName && val === logicalName ? 'bound' : 'parameter');
            properties.push({ name: propName, type, mode, value: val });
        });
    }

    return { name, formFactors, properties };
}

export async function openPcfConfiguratorModal(editor, component) {
    const spec = getControlPcfSpec(component);
    if (!spec) return;

    const attr = component.getAttributes();
    const existing = parsePcfConfig(attr.pcf_config);
    const allControls = await Crm.GetCustomControls(spec.dataType, spec.controlType);

    const dialogParams = (editor.getWrapper()?.find('.DDBParameter') || []).map((c) => {
        const a = c.getAttributes();
        return { name: a.logicalname, type: a.parametertype };
    }).filter((p) => !Helper.isEmpty(p.name));

    const container = document.createElement('div');
    container.style.cssText = 'padding:8px;font-family:sans-serif;font-size:13px;';

    const headerBar = document.createElement('div');
    headerBar.style.cssText = 'margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;';
    const badgeText = spec.allowAny
        ? 'Compatible Type: Any PCF (Custom Placeholder)'
        : `Compatible Type: ${spec.controlType === 'dataset' ? 'Dataset (Subgrid)' : spec.dataType}`;
    headerBar.innerHTML = `<strong>${Helper.escapeHtml(badgeText)}</strong>`;
    container.appendChild(headerBar);

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Filter PCF controls by name...';
    searchInput.style.cssText = 'width:100%;box-sizing:border-box;padding:5px;margin-bottom:6px;';
    container.appendChild(searchInput);

    const selectEl = document.createElement('select');
    selectEl.className = 'ddb-pcf-select';
    selectEl.style.cssText = 'width:100%;padding:5px;margin-bottom:10px;';
    container.appendChild(selectEl);

    const populateOptions = (filterText = '') => {
        const lower = filterText.trim().toLowerCase();
        const prev = selectEl.value || existing?.name || '';
        selectEl.innerHTML = '';
        const blankOpt = document.createElement('option');
        blankOpt.value = '';
        blankOpt.textContent = '-- Select PCF Control --';
        selectEl.appendChild(blankOpt);

        const list = allControls.filter((c) => !lower || c.name.toLowerCase().includes(lower) || (c.display_name || '').toLowerCase().includes(lower));
        if (existing?.name && !list.some((c) => c.name === existing.name)) {
            list.unshift({ name: existing.name, display_name: existing.name });
        }
        list.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.display_name && c.display_name !== c.name ? `${c.display_name} (${c.name})` : c.name;
            if (c.name === prev) opt.selected = true;
            selectEl.appendChild(opt);
        });
    };
    populateOptions('');
    searchInput.addEventListener('input', () => populateOptions(searchInput.value));

    const ffRow = document.createElement('div');
    ffRow.style.cssText = 'margin-bottom:10px;';
    ffRow.innerHTML = '<span style="margin-right:8px;font-weight:bold;">Form Factors:</span>';
    const ffCheckboxes = {};
    [['0', 'Web (0)'], ['1', 'Phone (1)'], ['2', 'Tablet (2)']].forEach(([val, lbl]) => {
        const labelEl = document.createElement('label');
        labelEl.style.marginRight = '12px';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = val;
        cb.checked = existing ? existing.formFactors.includes(val) : true;
        ffCheckboxes[val] = cb;
        labelEl.appendChild(cb);
        labelEl.append(` ${lbl}`);
        ffRow.appendChild(labelEl);
    });
    container.appendChild(ffRow);

    const propsHost = document.createElement('div');
    propsHost.className = 'ddb-pcf-props';
    propsHost.style.cssText = 'max-height:220px;overflow-y:auto;border:1px solid #ccc;padding:6px;margin-bottom:8px;';
    container.appendChild(propsHost);

    const errorEl = document.createElement('div');
    errorEl.className = 'ddb-pcf-error';
    errorEl.style.cssText = 'color:#c00;font-weight:bold;margin-bottom:6px;display:none;';
    container.appendChild(errorEl);

    const previewEl = document.createElement('textarea');
    previewEl.className = 'ddb-pcf-preview';
    previewEl.readOnly = true;
    previewEl.rows = 4;
    previewEl.style.cssText = 'width:100%;box-sizing:border-box;font-family:monospace;font-size:11px;margin-bottom:8px;';
    container.appendChild(previewEl);

    let currentManifest = null;
    let propertyControls = [];

    const collectConfig = () => {
        const name = selectEl.value;
        if (!name) return null;
        const formFactors = Object.entries(ffCheckboxes).filter(([, cb]) => cb.checked).map(([v]) => v);
        const properties = propertyControls.map((pc) => ({
            name: pc.prop.name,
            type: pc.type,
            mode: pc.modeSelect ? pc.modeSelect.value : pc.fixedMode,
            value: pc.getValue(),
        }));
        return { name, formFactors: formFactors.length ? formFactors : ['0', '1', '2'], properties };
    };

    const updatePreview = () => {
        const cfg = collectConfig();
        previewEl.value = cfg ? buildPcfControlDescriptionXml(attr.uniqueid || '', cfg, attr.logicalname || '') : '';
    };

    Object.values(ffCheckboxes).forEach((cb) => cb.addEventListener('change', updatePreview));

    const renderProperties = async (pcfName) => {
        propsHost.innerHTML = '';
        propertyControls = [];
        errorEl.style.display = 'none';
        if (!pcfName) {
            propsHost.textContent = 'Select a PCF control to load its manifest properties.';
            updatePreview();
            return;
        }
        currentManifest = await Crm.GetCustomControlManifest(pcfName);
        const manifestProps = currentManifest?.properties || [];
        if (manifestProps.length === 0) {
            propsHost.textContent = 'No configurable properties found in manifest.';
            updatePreview();
            return;
        }

        let primaryBoundUsed = false;
        manifestProps.forEach((prop) => {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:6px;';

            const savedProp = existing?.name === pcfName
                ? existing.properties.find((ep) => ep.name === prop.name)
                : null;
            const resolvedType = savedProp?.type || (prop.of_types?.includes(spec.dataType) ? spec.dataType : (prop.of_types?.[0] || 'SingleLine.Text'));

            const lbl = document.createElement('span');
            lbl.style.cssText = 'min-width:140px;font-weight:bold;';
            lbl.textContent = `${prop.display_name || prop.name}${prop.required ? ' (*)' : ''}`;
            row.appendChild(lbl);

            const isPrimaryBound = !spec.allowAny && prop.usage === 'bound' && !primaryBoundUsed;
            if (isPrimaryBound) {
                primaryBoundUsed = true;
                const boundInput = document.createElement('input');
                boundInput.type = 'text';
                boundInput.readOnly = true;
                boundInput.value = attr.logicalname || '';
                boundInput.style.cssText = 'flex:1;padding:3px;background:#eee;';
                row.appendChild(boundInput);
                propertyControls.push({ prop, type: resolvedType, fixedMode: 'bound', getValue: () => boundInput.value });
            } else {
                const modeSelect = document.createElement('select');
                modeSelect.style.padding = '3px';
                [['static', 'Static'], ['parameter', 'Parameter']].forEach(([mVal, mLbl]) => {
                    const o = document.createElement('option');
                    o.value = mVal;
                    o.textContent = mLbl;
                    modeSelect.appendChild(o);
                });
                modeSelect.value = savedProp?.mode === 'parameter' ? 'parameter' : 'static';
                row.appendChild(modeSelect);

                const valHost = document.createElement('div');
                valHost.style.flex = '1';
                row.appendChild(valHost);

                let currentInput;
                const renderValControl = (initialVal) => {
                    valHost.innerHTML = '';
                    if (modeSelect.value === 'parameter') {
                        const sel = document.createElement('select');
                        sel.style.cssText = 'width:100%;padding:3px;';
                        const emptyOpt = document.createElement('option');
                        emptyOpt.value = '';
                        emptyOpt.textContent = '-- Select Parameter --';
                        sel.appendChild(emptyOpt);
                        dialogParams.forEach((dp) => {
                            const o = document.createElement('option');
                            o.value = dp.name;
                            o.textContent = `${dp.name} (${dp.type})`;
                            if (dp.name === initialVal) o.selected = true;
                            sel.appendChild(o);
                        });
                        sel.addEventListener('change', updatePreview);
                        valHost.appendChild(sel);
                        currentInput = sel;
                    } else if (prop.enum_values?.length > 0) {
                        const sel = document.createElement('select');
                        sel.style.cssText = 'width:100%;padding:3px;';
                        prop.enum_values.forEach((ev) => {
                            const o = document.createElement('option');
                            o.value = ev.Value;
                            o.textContent = ev.Name;
                            if (ev.Value === initialVal) o.selected = true;
                            sel.appendChild(o);
                        });
                        sel.addEventListener('change', updatePreview);
                        valHost.appendChild(sel);
                        currentInput = sel;
                    } else {
                        const inp = document.createElement('input');
                        inp.type = 'text';
                        inp.value = initialVal ?? '';
                        inp.style.cssText = 'width:100%;box-sizing:border-box;padding:3px;';
                        inp.addEventListener('input', updatePreview);
                        valHost.appendChild(inp);
                        currentInput = inp;
                    }
                    updatePreview();
                };

                renderValControl(savedProp?.value ?? '');
                modeSelect.addEventListener('change', () => renderValControl(''));
                propertyControls.push({ prop, type: resolvedType, modeSelect, getValue: () => currentInput?.value ?? '' });
            }

            propsHost.appendChild(row);
        });
        updatePreview();
    };

    selectEl.addEventListener('change', () => renderProperties(selectEl.value));

    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'ddb-pcf-save';
    saveBtn.textContent = 'Save PCF';
    saveBtn.onclick = () => {
        const cfg = collectConfig();
        if (!cfg) {
            errorEl.textContent = 'Please select a PCF control.';
            errorEl.style.display = 'block';
            return;
        }
        const missing = propertyControls.find((pc) => pc.prop.required && pc.fixedMode !== 'bound' && Helper.isEmpty(pc.getValue()));
        if (missing) {
            errorEl.textContent = `Required property "${missing.prop.display_name || missing.prop.name}" cannot be empty.`;
            errorEl.style.display = 'block';
            return;
        }
        component.setAttributes({
            ...component.getAttributes(),
            pcf_name: cfg.name,
            pcf_config: serializePcfConfig(cfg),
        });
        setTraitText(component, 'button_pcf', cfg.name);
        component.view?.render();
        editor.Modal.close();
    };

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'ddb-pcf-remove';
    removeBtn.textContent = 'Remove PCF';
    removeBtn.onclick = () => {
        component.setAttributes({
            ...component.getAttributes(),
            pcf_name: '',
            pcf_config: '',
        });
        setTraitText(component, 'button_pcf', spec.allowAny ? 'Select PCF Control' : 'Configure PCF');
        component.view?.render();
        editor.Modal.close();
    };

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'ddb-pcf-cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.onclick = () => editor.Modal.close();

    btnRow.append(removeBtn, cancelBtn, saveBtn);
    container.appendChild(btnRow);

    editor.Modal.setTitle('PCF Control Configurator');
    editor.Modal.setContent(container);
    editor.Modal.open();

    await renderProperties(selectEl.value);
    return { container, selectEl, saveBtn, removeBtn, cancelBtn, previewEl, errorEl };
}
