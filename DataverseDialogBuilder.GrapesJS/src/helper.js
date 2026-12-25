import * as Const from './const';
import * as Crm from './crm';
import * as ControlName from './controlname';
import xmlFormat from 'xml-formatter';
import { v4 as uuidv4 } from 'uuid';
import { buildPcfControlDescriptionXml } from './pcf';

const helpers = {
    toArray: (value) => {
        if (value === undefined || value === null) return [];
        return Array.isArray(value) ? value : [value];
    },
    toString: (value) => {
        if (value === undefined || value === null) return '';
        if (typeof value === 'string' && value.trim().length === 0) return '';
        return String(value);
    },
    toNumber: (value) => {
        if (value === undefined || value === null) return 0;
        if (typeof value === 'string' && value.trim().length === 0) return 0;
        const num = Number(value);
        return Number.isNaN(num) ? 0 : num;
    },
    toNumberWithDefault: (value, defaultValue) => {
        if (value === undefined || value === null) return defaultValue;
        if (typeof value === 'string' && value.trim().length === 0) return defaultValue;
        const num = Number(value);
        return Number.isNaN(num) ? defaultValue : num;
    },
    cleanGUID: (value) => {
        if (value === undefined || value === null) return '';
        return String(value).replace(/[{}]/g, '');
    },
    cleanGUIDWithDefaultNewGuid: (value) => {
        if (value === undefined || value === null || (typeof value === 'string' && value.trim().length === 0)) {
            return uuidv4().toUpperCase();
        }
        return String(value).replace(/[{}]/g, '').toUpperCase();
    },
    isEmpty: (value) => {
        if (value === undefined || value === null) return true;
        if (typeof value === 'string' && value.trim().length === 0) return true;
        return false;
    },
    toTrueFalse: (value) => {
        if (value === undefined || value === null || value === '' || value === '0' || value === 'false' || value === false) return false;
        return true;
    },
    to01: (value) => {
        if (value === undefined || value === null || value === '' || value === '0' || value === 'false' || value === false) return '0';
        return '1';
    },
    to01WithDefault: (value, defaultValue) => {
        if (value === undefined || value === null || value === '') return defaultValue;
        if (value === '0' || value === 'false' || value === false) return '0';
        return '1';
    },
    toStringWithDefault: (value, defaultValue = '') => {
        if (value === undefined || value === null) return defaultValue;
        return value;
    },
    toGuidWithDefaultNewGuid: (value) => {
        if (value === undefined || value === null) return uuidv4().toUpperCase();
        if (typeof value === 'string' && value.trim().length === 0) return uuidv4().toUpperCase();
        return value;
    },
    isTrue: (value) => {
        if (value === undefined || value === null || value === '' || value === '0' || value === 'false' || value === false) return false;
        return true;
    },
    isFalse: (value) => {
        if (value === undefined || value === null || value === '' || value === '0' || value === 'false' || value === false) return true;
        return false;
    },
    toGuid: (value) => {
        if (value === undefined || value === null || value === '' || value === 'undefined' || value === '{undefined}') {
            return uuidv4().toLowerCase().replace(/[{}]/g, '');
        }
        return String(value).replace(/[{}]/g, '');
    },
    getRowsClass: (rows) => {
        if (helpers.isEmpty(rows)) return '';
        const num = Number(rows);
        if (Number.isNaN(num) || num <= 0) return '';
        return num <= 10 ? `Row${num}` : 'Row10';
    },
    msg: (editor, message, callback) => {
        try {
            Crm.getXrm();
            Crm.ShowAlert(message);
        } catch {
            if (typeof callback === 'function') callback();
        }
    },
    msgInformation: (editor, message, callback) => {
        const modal = editor.Modal;
        modal.setTitle(Const.Information);
        modal.setContent(message);
        modal
            .open()
            .getModel()
            .once('change:open', () => {
                if (typeof callback === 'function') callback();
            });
    },
    isValidId: (value) => {
        if (typeof value !== 'string') return false;
        const normalized = value.toLowerCase();
        if (!normalized.includes('_')) return false;
        return /^[a-z][0-9a-z_]+$/.test(normalized);
    },
    isLogicalName: (value) => {
        if (typeof value !== 'string') return false;
        if (!value.includes('_')) return false;
        return /^[a-z][0-9a-z_]+$/.test(value);
    },
    isWebresource: (value) => {
        if (typeof value !== 'string') return false;
        if (!value.includes('_')) return false;
        return /^[a-z][0-9a-zA-Z_/.]+$/.test(value);
    },
    isValidName: (value) => {
        if (typeof value !== 'string') return false;
        return /^[a-zA-Z_][a-zA-Z0-9_.]+$/.test(value);
    },
    UndefinedToEmpty: (value) => {
        if (value === undefined || value === null) return '';
        return value;
    },
    getLanguageCode: (editor) => {
        const metadataModel = editor?.getWrapper?.()?.find(`.DDBMetadata`);
        if (metadataModel && metadataModel.length === 1) {
            const { languagecode } = metadataModel[0].getAttributes('languagecode');
            if (languagecode) return languagecode;
        }
        return '1033';
    },
    isComponentSupportPCF: (comp) => {
        return comp.is('ControlChartComponent') || comp.is('ControlDateTimeComponent') || comp.is('ControlDropDownComponent') || comp.is('ControlIframeComponent') || comp.is('ControlLookupComponent') || comp.is('ControlNumberComponent') || comp.is('ControlOptionSetComponent') || comp.is('ControlSubgridComponent') || comp.is('ControlTextAreaComponent') || comp.is('ControlTextBoxComponent') || comp.is('ControlTwoOptionsComponent');
    },
    isComponentSupportOnChange: (comp) => {
        return comp.is('ControlDateTimeComponent') || comp.is('ControlDropDownComponent') || comp.is('ControlLookupComponent') || comp.is('ControlNumberComponent') || comp.is('ControlOptionSetComponent') || comp.is('ControlTextAreaComponent') || comp.is('ControlTextBoxComponent') || comp.is('ControlTwoOptionsComponent');
    },
    escapeXml: (unsafe) => {
        if (unsafe === undefined || unsafe === null) return '';
        const map = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' };
        return String(unsafe).replace(/[<>&'"]/g, (c) => map[c]);
    },
    escapeHtml: (unsafe) => {
        return helpers.escapeXml(unsafe);
    },
    ShowHideLogicalName(editor, logicalname) {
        if (logicalname === undefined || logicalname === null) return '';
        const normalized = String(logicalname).toLowerCase();
        const btn = editor?.Panels?.getButton?.('options', 'button_logicalname');
        const isActive = btn ? (typeof btn.get === 'function' ? btn.get('active') === true : btn.active === true) : false;
        if (isActive) {
            return `<span class='LogicalName'>${helpers.escapeHtml(normalized)}</span>`;
        }
        return '';
    },
    GetFormXml(editor) {
        const components = editor.getComponents();
        const metadata = components.filter((c) => c.attributes.type === 'MetadataComponent')[0];
        const header = components.filter((c) => c.attributes.type === 'HeaderComponent')[0];
        const tabs = components.filter((c) => c.attributes.type === 'TabsComponent')[0];
        const footer = components.filter((c) => c.attributes.type === 'FooterComponent')[0];

        const esc = (v) => helpers.escapeXml(helpers.toString(v));

        const getParameters = () => {
            if (!metadata) return '';
            let parameters = '';
            metadata
                .components()
                .filter((comp) => comp.is('ParameterComponent'))
                .forEach((comp) => {
                    parameters += comp.toFormXml();
                });
            if (parameters.length > 0) parameters = `<formparameters>${parameters}</formparameters>`;
            return parameters;
        };

        const getEvents = () => {
            if (!metadata) return '';
            let events = '';
            metadata
                .components()
                .filter((comp) => comp.is('EventComponent'))
                .forEach((comp) => {
                    events += comp.toFormXml();
                });
            if (events.length > 0) events = `<events>${events}</events>`;
            return events;
        };

        const getJavaScripts = () => {
            if (!metadata) return '';
            let javascripts = '';
            metadata
                .components()
                .filter((comp) => comp.is('JavaScriptComponent'))
                .forEach((comp) => {
                    javascripts += comp.toFormXml();
                });
            if (javascripts.length > 0) {
                javascripts = `<clientresources><internalresources><clientincludes>${javascripts}</clientincludes></internalresources></clientresources>`;
            }
            return javascripts;
        };

        const getControlDescriptions = () => {
            const getControlDescription = (forControl, controlName, parameters) =>
                `<controlDescription forControl='{${esc(forControl)}}'>${[0, 1, 2, 3].map((ff) => `<customControl name='${esc(controlName)}' formFactor='${ff}'>${parameters}</customControl>`).join('')}</controlDescription>`;

            const wrapper = editor.getWrapper();
            if (!wrapper) return '';

            const paramTags = (entries) => `<parameters>${entries.map(([tag, type, val, extra = '']) => `<${tag}${extra} type='${type}'>${esc(val)}</${tag}>`).join('')}</parameters>`;

            const specs = [
                {
                    selector: '.DDBControlAdvFind',
                    controlName: ControlName.MscrmControls_ConditionBuilder_ConditionBuilderControl,
                    params: (a) => paramTags([
                        ['entitylogicalname', 'SingleLine.Text', a.para_entitylogicalname],
                        ['fetchxml', 'SingleLine.Text', a.para_fetchxml],
                        ['isvalid', 'Boolean', a.para_isvalid],
                        ['validationerrormessage', 'SingleLine.Text', a.para_validationerrormessage],
                    ]),
                },
                {
                    selector: '.DDBControlAdvFindAndResult',
                    controlName: ControlName.MscrmControls_RollupQuery_RollupQueryEditorControl,
                    params: (a) => paramTags([
                        ['entitylogicalname', 'SingleLine.Text', a.para_entitylogicalname],
                        ['fetchxml', 'SingleLine.Text', a.para_fetchxml],
                    ]),
                },
                {
                    selector: '.DDBControlAdvFindResult',
                    controlName: ControlName.MscrmControls_Grid_FetchXmlResultsViewer,
                    params: (a) => paramTags([
                        ['entitylogicalname', 'SingleLine.Text', a.para_entitylogicalname],
                        ['fetchxml', 'SingleLine.Text', a.para_fetchxml],
                        ['layoutxml', 'SingleLine.Text', a.para_layout_xml],
                        ['selectedrecords', 'Multiple', a.para_selected_records],
                    ]),
                },
                {
                    selector: '.DDBControlUpload',
                    controlName: ControlName.MscrmControls_FieldControls_FileUploaderControl,
                    params: (a) => paramTags([
                        ['value', 'SingleLine.Text', a.logicalname],
                        ['filename', 'SingleLine.Text', a.para_attachment_file_name],
                        ['size', 'Whole.None', a.para_uploaded_file_size],
                    ]),
                },
                {
                    selector: '.DDBControlRichTextBox',
                    controlName: ControlName.MscrmControls_RichTextEditor_RichTextEditorControl,
                    params: (a) => (this.isEmpty(a.lib) ? '' : `<parameters><configUrl static="true" type="SingleLine.URL">${esc(a.lib)}</configUrl></parameters>`),
                },
                {
                    selector: '.DDBControlEntityOptionSet',
                    controlName: ControlName.MscrmControls_FieldControls_EntityOptionSetControl,
                    params: (a) => paramTags([['value', 'SingleLine.Text', a.para_entitylogicalname]]),
                },
                {
                    selector: '.DDBControlDateTime',
                    when: (a) => a.datetimetype === 'Time' && this.isEmpty(a.pcf_config),
                    controlName: ControlName.MscrmControls_FieldControls_TimeControl,
                    params: (a) => paramTags([['value', 'DateAndTime.DateAndTime', a.logicalname]]),
                },
                {
                    selector: '.DDBControlUnknown',
                    raw: (a) => (!this.isEmpty(a.control_description) ? a.control_description : ''),
                },
                {
                    selector: '.DDBControlMultiselectLookup',
                    controlName: ControlName.MscrmControls_AppCommon_PartyListWrapper,
                    params: (a) => `<parameters><targetEntities type="SingleLine.Text">${esc(a.para_targetentities)}</targetEntities><selectedEntities type="SingleLine.Text">${esc(a.para_selectedentities)}</selectedEntities><isDisabled type="SingleLine.Text">${esc(a.para_isdisabled)}</isDisabled><disableMru type="SingleLine.Text">${esc(a.para_disablemru)}</disableMru></parameters>`,
                },
                {
                    selector: '.DDBControlTextBox',
                    when: (a) => a.textboxtype === 'Phone' && this.isEmpty(a.pcf_config),
                    controlName: ControlName.MscrmControls_FieldControls_PhoneNumberControl,
                    params: (a) => paramTags([['value', 'SingleLine.Phone', a.logicalname]]),
                },
                {
                    selector: '.DDBControlTwoOptions',
                    when: (a) => a.twooptionstype === 'Toggle' && this.isEmpty(a.pcf_config),
                    controlName: ControlName.MscrmControls_FieldControls_ToggleControl,
                    params: (a) => paramTags([['value', 'TwoOptions', a.logicalname]]),
                },
            ];

            let controlDescription = '';
            specs.forEach((spec) => {
                wrapper.find(spec.selector).forEach((comp) => {
                    const attr = comp.getAttributes();
                    if (spec.raw) {
                        controlDescription += spec.raw(attr);
                    } else if (!spec.when || spec.when(attr)) {
                        controlDescription += getControlDescription(attr.uniqueid, spec.controlName, spec.params(attr));
                    }
                });
            });

            const pcfSelectors = [
                '.DDBControlTextBox',
                '.DDBControlTextArea',
                '.DDBControlNumber',
                '.DDBControlDateTime',
                '.DDBControlOptionSet',
                '.DDBControlTwoOptions',
                '.DDBControlLookup',
                '.DDBControlDropDown',
                '.DDBControlSubgrid',
                '.DDBControlCustomPcf',
            ];
            pcfSelectors.forEach((sel) => {
                wrapper.find(sel).forEach((comp) => {
                    const attr = comp.getAttributes();
                    if (!this.isEmpty(attr.pcf_config)) {
                        controlDescription += buildPcfControlDescriptionXml(attr.uniqueid, attr.pcf_config, attr.logicalname);
                    }
                });
            });

            return controlDescription.length > 0 ? `<controlDescriptions>${controlDescription}</controlDescriptions>` : '';
        };

        const dialog = `<form>${getParameters()}${getEvents()}${getJavaScripts()}${header?.toFormXml() ?? ''}${tabs?.toFormXml() ?? ''}${footer?.toFormXml() ?? ''}${getControlDescriptions()}</form>`;
        return xmlFormat.minify(dialog);
    }
};

export default helpers;