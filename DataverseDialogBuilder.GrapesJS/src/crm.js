import * as GUID from './guid';

export function getXrm() {
    if (typeof window !== 'undefined' && window.Xrm !== undefined) {
        return window.Xrm;
    }
    if (typeof parent !== 'undefined' && parent?.Xrm !== undefined) {
        return parent.Xrm;
    }
    throw new Error('Not found Xrm in the current context');
}

export async function ExecuteCustomAction(functionName, obj) {
    const req = {
        f: functionName,
        input: JSON.stringify(obj),
        getMetadata() {
            return {
                boundParameter: null,
                parameterTypes: {
                    f: {
                        typeName: 'Edm.String',
                        structuralProperty: 1,
                    },
                    input: {
                        typeName: 'Edm.String',
                        structuralProperty: 1,
                    },
                },
                operationType: 0,
                operationName: 'pl_DataverseDialogBuilder',
            };
        },
    };
    const res = await getXrm().WebApi.online.execute(req);
    if (!res?.ok) {
        return { ok: false, message: JSON.stringify({ f: req.f, input: obj }) };
    }
    const json = await res.json();
    if (!json || json.output === null || json.output === undefined) {
        return { ok: false, message: JSON.stringify({ f: req.f, input: obj }) };
    }
    return JSON.parse(json.output);
}

export async function GetViewId(entity_logical_name, view_name) {
    try {
        const output = await ExecuteCustomAction('GetViewId', { entity_logical_name, view_name });
        return output.view_id ?? GUID.EMPTY;
    } catch {
        return GUID.EMPTY;
    }
}

export async function GetVisualizationId(entity_logical_name, visualization_name) {
    try {
        const output = await ExecuteCustomAction('GetVisualizationId', { entity_logical_name, visualization_name });
        return output.visualization_id ?? GUID.EMPTY;
    } catch {
        return GUID.EMPTY;
    }
}

export async function GetViewName(entity_logical_name, view_id) {
    try {
        const output = await ExecuteCustomAction('GetViewName', { entity_logical_name, view_id });
        return output.view_name ?? 'Account Lookup View';
    } catch {
        return 'Account Lookup View';
    }
}

export async function GetGlobalOptionSet() {
    try {
        const output = await ExecuteCustomAction('GetGlobalOptionSet', {});
        return output.optionsets.map((x) => ({ id: x, name: x }));
    } catch {
        return [{ id: 'pl_globaloptionset', name: 'pl_globaloptionset' }];
    }
}

export async function IsGlobalOptionSet(option_set_name) {
    try {
        const output = await ExecuteCustomAction('IsGlobalOptionSet', { option_set_name });
        return output.is_global;
    } catch {
        return option_set_name === 'pl_globaloptionset';
    }
}

export async function ParseLocalOptionSet(option_set_name) {
    try {
        const output = await ExecuteCustomAction('ParseLocalOptionSet', { option_set_name });
        return { entity_logical_name: output.entity_logical_name, option_set_name: output.option_set_name };
    } catch {
        return {
            entity_logical_name: 'contact',
            option_set_name: 'donotemail',
        };
    }
}

export async function GetGlobalOptionSetValue(option_set_name) {
    try {
        const output = await ExecuteCustomAction('GetGlobalOptionSetValue', { option_set_name });
        return output.values.map((x) => ({ id: x.Value, name: x.Name }));
    } catch {
        return [
            { id: '-1', name: ' ' },
            { id: '100000001', name: 'Item 1' },
        ];
    }
}

export async function GetLocalOptionSet(entity_logical_name) {
    try {
        const output = await ExecuteCustomAction('GetLocalOptionSet', { entity_logical_name });
        return output.optionsets.map((x) => ({ id: `${entity_logical_name}_${x}`, name: x }));
    } catch {
        return [{ id: `${entity_logical_name}_accountcategorycode`, name: 'account_accountcategorycode' }];
    }
}

export async function GetLocalOptionSetValue(entity_logical_name, option_set_name) {
    try {
        const output = await ExecuteCustomAction('GetLocalOptionSetValue', { entity_logical_name, option_set_name });
        return output.values.map((x) => ({ id: x.Value, name: x.Name }));
    } catch {
        return [
            { id: '-1', name: ' ' },
            { id: '1', name: 'Preferred Customer' },
        ];
    }
}

export async function GetLocalTwoOptionSet(entity_logical_name) {
    try {
        const output = await ExecuteCustomAction('GetLocalTwoOptionSet', { entity_logical_name });
        return output.optionsets.map((x) => ({ id: `${entity_logical_name}_${x}`, name: x }));
    } catch {
        return [{ id: 'contact_donotemail', name: 'contact_donotemail' }];
    }
}

export async function GetLocalTwoOptionSetValue(entity_logical_name, option_set_name) {
    try {
        const output = await ExecuteCustomAction('GetLocalTwoOptionSetValue', { entity_logical_name, option_set_name });
        return output.values.map((x) => ({ id: x.Value, name: x.Name }));
    } catch {
        return [
            { id: '0', name: 'Yes' },
            { id: '1', name: 'No' },
        ];
    }
}

export async function GetCharts(entity_logical_name) {
    try {
        const output = await ExecuteCustomAction('GetCharts', { entity_logical_name });
        return output.charts.map((x) => ({ id: x.Value, name: x.Name }));
    } catch {
        return [{ id: GUID.EMPTY, name: 'New Accounts By Month' }];
    }
}

export async function GetObjectTypeCode(entity_logical_name) {
    try {
        return await ExecuteCustomAction('GetObjectTypeCode', { entity_logical_name });
    } catch {
        return { object_type_code: 1 };
    }
}

export async function GetLanguageCode() {
    try {
        const output = await ExecuteCustomAction('GetLanguageCode', {});
        return output.languagecode;
    } catch {
        return 1033;
    }
}

export async function GetForm(formid) {
    try {
        return await ExecuteCustomAction('GetForm', { formid });
    } catch {
        return { formxml: '', languagecode: 1033, logicalname: '', description: '', fulldescription: '' };
    }
}

const OFFLINE_PCF_MANIFESTS = [
    {
        id: '{10000000-0000-0000-0000-000000000001}',
        name: 'Contoso.StarRating',
        display_name: 'Star Rating',
        control_type: 'standard',
        primary_types: ['Whole.None', 'Decimal'],
        properties: [
            { name: 'ratingValue', display_name: 'Rating Value', usage: 'bound', required: true, of_types: ['Whole.None', 'Decimal'], enum_values: [] },
            { name: 'maxStars', display_name: 'Max Stars', usage: 'input', required: false, of_types: ['Whole.None'], enum_values: [] },
            { name: 'theme', display_name: 'Theme', usage: 'input', required: false, of_types: ['Enum'], enum_values: [{ Name: 'Gold', Value: 'gold' }, { Name: 'Blue', Value: 'blue' }] },
        ],
        datasets: [],
    },
    {
        id: '{10000000-0000-0000-0000-000000000002}',
        name: 'Contoso.MaskedInput',
        display_name: 'Masked Input',
        control_type: 'standard',
        primary_types: ['SingleLine.Text', 'SingleLine.Phone', 'SingleLine.Email'],
        properties: [
            { name: 'value', display_name: 'Value', usage: 'bound', required: true, of_types: ['SingleLine.Text', 'SingleLine.Phone', 'SingleLine.Email'], enum_values: [] },
            { name: 'mask', display_name: 'Input Mask', usage: 'input', required: true, of_types: ['SingleLine.Text'], enum_values: [] },
        ],
        datasets: [],
    },
    {
        id: '{10000000-0000-0000-0000-000000000003}',
        name: 'Contoso.KanbanBoard',
        display_name: 'Kanban Board',
        control_type: 'dataset',
        primary_types: [],
        properties: [
            { name: 'groupByField', display_name: 'Group By Field', usage: 'input', required: true, of_types: ['SingleLine.Text'], enum_values: [] },
        ],
        datasets: [{ name: 'records', display_name: 'Records' }],
    },
    {
        id: '{10000000-0000-0000-0000-000000000004}',
        name: 'PowerAppsModernization.ModernReports.ModernReportViewer',
        display_name: 'Modern Report Viewer',
        control_type: 'standard',
        primary_types: ['SingleLine.Text'],
        properties: [
            { name: 'dialogHeader', display_name: 'Dialog Header', usage: 'input', required: false, of_types: ['SingleLine.Text'], enum_values: [] },
            { name: 'reportUrl', display_name: 'Report URL', usage: 'input', required: true, of_types: ['SingleLine.Text'], enum_values: [] },
        ],
        datasets: [],
    },
];

export async function GetCustomControls(data_type = '', control_type = '') {
    try {
        const output = await ExecuteCustomAction('GetCustomControls', { data_type, control_type });
        return output.controls ?? [];
    } catch {
        return OFFLINE_PCF_MANIFESTS.filter((c) => {
            if (control_type && c.control_type !== control_type) return false;
            if (data_type && !c.primary_types.includes(data_type)) return false;
            return true;
        }).map(({ id, name, display_name, control_type: ct, primary_types }) => ({
            id,
            name,
            display_name,
            control_type: ct,
            primary_types,
        }));
    }
}

export async function GetCustomControlManifest(name) {
    try {
        const output = await ExecuteCustomAction('GetCustomControlManifest', { name });
        return output.manifest ?? null;
    } catch {
        return OFFLINE_PCF_MANIFESTS.find((c) => c.name === name) ?? null;
    }
}

export function ShowProcessing(text) {
    try {
        getXrm().Utility.showProgressIndicator(text === undefined ? 'Processing ...' : text);
    } catch { /* ignore outside Dataverse */ }
}

export function HideProcessing() {
    try {
        getXrm().Utility.closeProgressIndicator();
    } catch { /* ignore outside Dataverse */ }
}

export function ShowAlert(message) {
    try {
        getXrm().Navigation.openAlertDialog({ text: message, title: 'Alert' }, { height: 300, width: 500 });
    } catch { /* ignore outside Dataverse */ }
}

export function ShowAlertWithCallback(message, successCallback, errorCallback) {
    try {
        getXrm().Navigation.openAlertDialog({ text: message, title: 'Alert' }, { height: 300, width: 500 }).then(successCallback, errorCallback);
    } catch { /* ignore outside Dataverse */ }
}

export async function ShowConfirm(message) {
    try {
        return await getXrm().Navigation.openConfirmDialog({ text: message, title: 'Confirm' }, { height: 300, width: 500 });
    } catch {
        return { confirmed: false, offline: true };
    }
}