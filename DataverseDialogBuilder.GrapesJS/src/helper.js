import * as Const from './const';
import * as Crm from './crm';
import * as ControlName from './controlname';
import xmlFormat from 'xml-formatter';
import { v4 as uuidv4 } from 'uuid';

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
        return String(unsafe).replace(/[<>&'"]/g, (c) => {
            switch (c) {
                case '<':
                    return '&lt;';
                case '>':
                    return '&gt;';
                case '&':
                    return '&amp;';
                case "'":
                    return '&apos;';
                case '"':
                    return '&quot;';
                default:
                    return c;
            }
        });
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
            const getControlDescription = (forControl, controlName, parameters) => `
<controlDescription forControl='{${esc(forControl)}}'>
    <customControl name='${esc(controlName)}' formFactor='0'>${parameters}</customControl>
    <customControl name='${esc(controlName)}' formFactor='1'>${parameters}</customControl>
    <customControl name='${esc(controlName)}' formFactor='2'>${parameters}</customControl>
    <customControl name='${esc(controlName)}' formFactor='3'>${parameters}</customControl>
</controlDescription>
`;

            const wrapper = editor.getWrapper();
            if (!wrapper) return '';

            let controlDescription = '';
            wrapper.find('.DDBControlAdvFind').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
<parameters>
    <entitylogicalname type='SingleLine.Text'>${esc(attr.para_entitylogicalname)}</entitylogicalname>
    <fetchxml type='SingleLine.Text'>${esc(attr.para_fetchxml)}</fetchxml>
    <isvalid type='Boolean'>${esc(attr.para_isvalid)}</isvalid>
    <validationerrormessage type='SingleLine.Text'>${esc(attr.para_validationerrormessage)}</validationerrormessage>
</parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_ConditionBuilder_ConditionBuilderControl, parameters);
            });
            wrapper.find('.DDBControlAdvFindAndResult').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
<parameters>
    <entitylogicalname type='SingleLine.Text'>${esc(attr.para_entitylogicalname)}</entitylogicalname>
    <fetchxml type='SingleLine.Text'>${esc(attr.para_fetchxml)}</fetchxml>
</parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_RollupQuery_RollupQueryEditorControl, parameters);
            });
            wrapper.find('.DDBControlAdvFindResult').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
<parameters>
    <entitylogicalname type='SingleLine.Text'>${esc(attr.para_entitylogicalname)}</entitylogicalname>
    <fetchxml type='SingleLine.Text'>${esc(attr.para_fetchxml)}</fetchxml>
    <layoutxml type='SingleLine.Text'>${esc(attr.para_layout_xml)}</layoutxml>
    <selectedrecords type='Multiple'>${esc(attr.para_selected_records)}</selectedrecords>
</parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_Grid_FetchXmlResultsViewer, parameters);
            });
            wrapper.find('.DDBControlUpload').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
<parameters>
    <value type="SingleLine.Text">${esc(attr.logicalname)}</value>
    <filename type="SingleLine.Text">${esc(attr.para_attachment_file_name)}</filename>
    <size type="Whole.None">${esc(attr.para_uploaded_file_size)}</size>
</parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_FieldControls_FileUploaderControl, parameters);
            });
            wrapper.find('.DDBControlRichTextBox').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
<parameters>
    <configUrl static="true" type="SingleLine.URL">${esc(attr.lib)}</configUrl>
</parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_RichTextEditor_RichTextEditorControl, this.isEmpty(attr.lib) ? '' : parameters);
            });
            wrapper.find('.DDBControlEntityOptionSet').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
    <parameters>
        <value type='SingleLine.Text'>${esc(attr.para_entitylogicalname)}</value>
    </parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_FieldControls_EntityOptionSetControl, parameters);
            });
            wrapper.find('.DDBControlDateTime').forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.datetimetype === 'Time') {
                    const parameters = `
    <parameters>
        <value type='DateAndTime.DateAndTime'>${esc(attr.logicalname)}</value>
    </parameters>`;
                    controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_FieldControls_TimeControl, parameters);
                }
            });
            wrapper.find('.DDBControlUnknown').forEach((comp) => {
                const attr = comp.getAttributes();
                if (!this.isEmpty(attr.control_description)) {
                    controlDescription += attr.control_description;
                }
            });
            wrapper.find('.DDBControlMultiselectLookup').forEach((comp) => {
                const attr = comp.getAttributes();
                const parameters = `
    <parameters>
        <targetEntities type="SingleLine.Text">${esc(attr.para_targetentities)}</targetEntities>
        <selectedEntities type="SingleLine.Text">${esc(attr.para_selectedentities)}</selectedEntities>
        <isDisabled type="SingleLine.Text">${esc(attr.para_isdisabled)}</isDisabled>
        <disableMru type="SingleLine.Text">${esc(attr.para_disablemru)}</disableMru>
    </parameters>`;
                controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_AppCommon_PartyListWrapper, parameters);
            });
            wrapper.find('.DDBControlTextBox').forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.textboxtype === 'Phone') {
                    const parameters = `
    <parameters>
        <value type='SingleLine.Phone'>${esc(attr.logicalname)}</value>
    </parameters>`;
                    controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_FieldControls_PhoneNumberControl, parameters);
                }
            });
            wrapper.find('.DDBControlTwoOptions').forEach((comp) => {
                const attr = comp.getAttributes();
                if (attr.twooptionstype === 'Toggle') {
                    const parameters = `
    <parameters>
        <value type='TwoOptions'>${esc(attr.logicalname)}</value>
    </parameters>`;
                    controlDescription += getControlDescription(attr.uniqueid, ControlName.MscrmControls_FieldControls_ToggleControl, parameters);
                }
            });
            if (controlDescription.length > 0) {
                return `<controlDescriptions>${controlDescription}</controlDescriptions>`;
            }
            return '';
        };

        const dialog = `<form>${getParameters()}${getEvents()}${getJavaScripts()}${header?.toFormXml() ?? ''}${tabs?.toFormXml() ?? ''}${footer?.toFormXml() ?? ''}${getControlDescriptions()}</form>`;
        return xmlFormat.minify(dialog);
    }
};

export default helpers;