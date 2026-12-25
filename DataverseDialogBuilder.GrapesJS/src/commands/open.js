import xml2js from 'xml2js';
import xmlFormat from 'xml-formatter';
import Helper from '../helper';
import * as Const from '../const';
import * as Crm from '../crm';
import * as GUID from '../guid';
import * as ControlName from '../controlname';

export function buildControlDescriptionMap(controldescriptions) {
    const map = new Map();
    Helper.toArray(controldescriptions?.controldescription).forEach((cd) => {
        const key = Helper.cleanGUID(cd?.$?.forControl).toLowerCase();
        if (key) {
            map.set(key, cd);
        }
    });
    return map;
}

export function getFirstCustomControl(controlDescription) {
    if (!controlDescription) return undefined;
    return Helper.toArray(controlDescription.customcontrol)[0];
}

export function getTextBoxType(classid, controlName) {
    switch (classid?.toLowerCase()) {
        case GUID.SLT_TEXT.toLowerCase():
            if (ControlName.MscrmControls_FieldControls_PhoneNumberControl === controlName) return 'Phone';
            return 'Text';
        case GUID.SLT_EMAIL.toLowerCase(): return 'Email';
        case GUID.SLT_URL.toLowerCase(): return 'URL';
        case GUID.SLT_TICKER_SYMBOL.toLowerCase(): return 'Ticker Symbol';
        default: return '';
    }
}

export function getNumberType(classid) {
    switch (classid?.toLowerCase()) {
        case GUID.NUMBER_CURRENCY.toLowerCase(): return 'Currency';
        case GUID.NUMBER_DECIMAL_NUMBER.toLowerCase(): return 'DecimalNumber';
        case GUID.NUMBER_FLOATING_POINT_NUMBER.toLowerCase(): return 'FloatingPointNumber';
        case GUID.NUMBER_WHOLE_NUMBER.toLowerCase(): return 'WholeNumber';
        default: return '';
    }
}

export function getDropdownType(classid) {
    switch (classid?.toLowerCase()) {
        case GUID.DROPDOWN_DURATION.toLowerCase(): return 'Duration';
        case GUID.DROPDOWN_LANGUAGE.toLowerCase(): return 'Language';
        case GUID.DROPDOWN_TIMEZONE.toLowerCase(): return 'TimeZone';
        default: return '';
    }
}

export function getOptionSetType(classid) {
    switch (classid?.toLowerCase()) {
        case GUID.OPTIONSET_MULTISELECT_OPTIONSET.toLowerCase(): return 'MultiSelect OptionSet';
        case GUID.OPTIONSET_OPTIONSET.toLowerCase(): return 'OptionSet';
        default: return '';
    }
}

export function getTwoOptionsType(classid, controlName) {
    switch (classid?.toLowerCase()) {
        case GUID.TWOOPTIONS_CHECKBOX.toLowerCase():
            if (ControlName.MscrmControls_FieldControls_ToggleControl === controlName) return 'Toggle';
            return 'Checkbox';
        case GUID.TWOOPTIONS_DROPDOWN.toLowerCase(): return 'Dropdown';
        default: return '';
    }
}

export function stripWebresourcePrefix(src) {
    if (typeof src !== 'string') return '';
    return src.startsWith('$webresource:') ? src.substring(13) : src;
}

export function getFirstHandler(event) {
    const handlers = event?.handlers ?? event?.internalhandlers;
    return Helper.toArray(handlers?.handler)[0];
}

export async function loadForm(editor, output) {
    const parser = new xml2js.Parser({
        explicitArray: false,
        trim: true,
        normalizeTags: true,
    });
    const result = await parser.parseStringPromise(output.formxml);
    const { clientresources, controldescriptions, events, formparameters, header, tabs, footer } = result.form || {};

    const cdMap = buildControlDescriptionMap(controldescriptions);
    const getControlDescription = (row) => {
        const key = Helper.cleanGUID(row?.cell?.control?.$?.uniqueid).toLowerCase();
        return key ? cdMap.get(key) : undefined;
    };
    const getCustomControl = (row) => getFirstCustomControl(getControlDescription(row));
    const getControlName = (row) => getCustomControl(row)?.$?.name ?? '';

    const block = (id) => editor.Blocks.get(id).attributes.content;
    const block_label = block('block_label');
    const block_tab = `<fieldset class="DDBTab"><legend>Tab</legend><fieldset class="DDBSections"><legend>Sections</legend></fieldset></fieldset>`;
    const block_tabheader = block('block_tabheader');
    const block_tabfooter = block('block_tabfooter');
    const block_footer = block('block_footer');
    const block_event = block('block_event');
    const block_parameter = block('block_parameter');
    const block_javascript = block('block_javascript');
    const block_button = block('block_button');
    const block_textbox = block('block_textbox');
    const block_datetime = block('block_datetime');
    const block_number = block('block_number');
    const block_lookup = block('block_lookup');
    const block_regarding = block('block_regarding');
    const block_iframe = block('block_iframe');
    const block_textarea = block('block_textarea');
    const block_dropdown = block('block_dropdown');
    const block_optionset = block('block_optionset');
    const block_twooptions = block('block_twooptions');
    const block_subgrid = block('block_subgrid');
    const block_chart = block('block_chart');
    const block_section = block('block_section');
    const block_advfind = block('block_advfind');
    const block_advfind_and_result = block('block_advfind_and_result');
    const block_advfind_result = block('block_advfind_result');
    const block_rich_text_box = block('block_rich_text_box');
    const block_entity_optionset = block('block_entity_optionset');
    const block_upload = block('block_upload');
    const block_unknown = `<div class='DDBControlUnknown'><div class='DDBControlLabel'></div><div class='DDBControlControl'></div></div>`;
    const block_multiselect_lookup = block('block_multiselect_lookup');

    const addLabel = (container, row) => {
        const label_c = container.append(block_label)[0];
        label_c.setAttributes({
            ...label_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            istitle: Helper.to01WithDefault(row?.cell?.control?.parameters?.istitle, '0'),
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addButton = (container, cell, event) => {
        const button_c = container.append(block_button)[0];
        const handlerUniqueId = getFirstHandler(event)?.$?.handlerUniqueId;
        button_c.setAttributes({
            ...button_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(cell?.labels?.label?.$?.description, '')}`,
            disabled: `${Helper.to01WithDefault(cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(cell?.$?.visible, '1')}`,
            eventid: handlerUniqueId ? Helper.cleanGUID(handlerUniqueId).toUpperCase() : '',
        });
    };

    const addEvent = (container, event) => {
        const handlers = event?.handlers ?? event?.internalhandlers;
        Helper.toArray(handlers?.handler).forEach((handler) => {
            const event_c = container.append(block_event)[0];
            event_c.setAttributes({
                ...event_c.getAttributes(),
                uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(handler?.$?.handlerUniqueId)}`,
                eventtype: `${Helper.toStringWithDefault(event?.$?.name?.toLowerCase(), '')}`,
                lib: stripWebresourcePrefix(Helper.toStringWithDefault(handler?.$?.libraryName, '')),
                func: `${Helper.toStringWithDefault(handler?.$?.functionName, '')}`,
                context: `${Helper.to01WithDefault(handler?.$?.passExecutionContext, '1')}`,
                parameters: `${Helper.toStringWithDefault(handler?.$?.parameters, '')}`,
            });
        });
    };

    const addParameter = (container, parameter) => {
        const parameter_c = container.append(block_parameter)[0];
        parameter_c.setAttributes({
            ...parameter_c.getAttributes(),
            logicalname: `${Helper.toStringWithDefault(parameter?.$?.name, '')}`,
            parametertype: `${Helper.toStringWithDefault(parameter?.$?.type, 'SafeString')}`,
        });
    };

    const addJavascript = (container, javascript) => {
        const javascript_c = container.append(block_javascript)[0];
        javascript_c.setAttributes({
            ...javascript_c.getAttributes(),
            lib: stripWebresourcePrefix(Helper.toStringWithDefault(javascript?.$?.src, '')),
        });
    };

    const addSection = (container, section) => {
        const section_c = container.append(block_section)[0];
        section_c.setAttributes({
            ...section_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(section?.$?.id)}`,
            logicalname: `${Helper.toStringWithDefault(section?.$?.name, '')}`,
            label: `${Helper.toStringWithDefault(section?.labels?.label?.$?.description, '')}`,
            labelwidth: `${Helper.toNumberWithDefault(section?.$?.labelwidth, 115)}`,
            alignment: `${Helper.toStringWithDefault(section?.$?.celllabelalignment, 'Left')}`,
            position: `${Helper.toStringWithDefault(section?.$?.celllabelposition, 'Left')}`,
            visible: `${Helper.to01WithDefault(section?.$?.visible, '1')}`,
        });
        return section_c;
    };

    const addTab = (container, tab) => {
        const tab_c = container.append(block_tab)[0];
        tab_c.setAttributes({
            ...tab_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.$?.id)}`,
            logicalname: `${Helper.toStringWithDefault(tab?.$?.name, '')}`,
        });
        return tab_c;
    };

    const addTabHeader = (container, tab) => {
        const tabheader_c = container.append(block_tabheader, { at: 0 })[0];
        tabheader_c.setAttributes({
            ...tabheader_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.tabheader?.$?.id)}`,
        });
        return tabheader_c;
    };

    const addTabFooter = (container, tab) => {
        const tabfooter_c = container.append(block_tabfooter)[0];
        tabfooter_c.setAttributes({
            ...tabfooter_c.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.tabfooter?.$?.id)}`,
        });
        return tabfooter_c;
    };

    const addTextBox = (container, row) => {
        const textbox = container.append(block_textbox)[0];
        textbox.setAttributes({
            ...textbox.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            textboxtype: getTextBoxType(row?.cell?.control?.$?.classid, getControlName(row)),
            maxlength: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.maxlength, 100)}`,
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addTextArea = (container, row) => {
        const textarea = container.append(block_textarea)[0];
        textarea.setAttributes({
            ...textarea.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            maxlength: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.maxlength, 100)}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addDateTime = (container, row) => {
        const getDateTimeType = () => {
            if (row?.cell?.control?.parameters?.format === 'Date') return 'Date';
            if (ControlName.MscrmControls_FieldControls_TimeControl === getControlName(row)) return 'Time';
            return 'DateAndTime';
        };
        const datetime = container.append(block_datetime)[0];
        datetime.setAttributes({
            ...datetime.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            datetimetype: getDateTimeType(),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addNumber = (container, row) => {
        const number = container.append(block_number)[0];
        number.setAttributes({
            ...number.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            numbertype: getNumberType(row?.cell?.control?.$?.classid),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            minvalue: Helper.toNumberWithDefault(row?.cell?.control?.parameters?.minvalue, 0),
            maxvalue: Helper.toNumberWithDefault(row?.cell?.control?.parameters?.maxvalue, 0),
            precision: Helper.toNumberWithDefault(row?.cell?.control?.parameters?.precision, 0),
        });
    };

    const addLookup = (container, row) => {
        const lookup = container.append(block_lookup)[0];
        const views = Helper.toArray(row?.cell?.control?.parameters?.targetentities?.targetentity);
        lookup.setAttributes({
            ...lookup.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            entitylogicalname01: `${Helper.toStringWithDefault(views[0]?.entitylogicalname, '')}`,
            entitylogicalname02: `${Helper.toStringWithDefault(views[1]?.entitylogicalname, '')}`,
            entitylogicalname03: `${Helper.toStringWithDefault(views[2]?.entitylogicalname, '')}`,
            entitylogicalname04: `${Helper.toStringWithDefault(views[3]?.entitylogicalname, '')}`,
            entitylogicalname05: `${Helper.toStringWithDefault(views[4]?.entitylogicalname, '')}`,
            viewid01: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.availableviewids, '')}`,
            viewid02: `${Helper.toStringWithDefault(views[1]?.defaultviewid, '')}`,
            viewid03: `${Helper.toStringWithDefault(views[2]?.defaultviewid, '')}`,
            viewid04: `${Helper.toStringWithDefault(views[3]?.defaultviewid, '')}`,
            viewid05: `${Helper.toStringWithDefault(views[4]?.defaultviewid, '')}`,
            disableviewpicker: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.disableviewpicker, '0')}`,
            disablequickfind: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.disablequickfind, '0')}`,
            disablemru: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.disablemru, '0')}`,
            autoresolve: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.autoresolve, '0')}`,
            usemainformdialogforcreate: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.usemainformdialogforcreate, '0')}`,
            usemainformdialogforedit: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.usemainformdialogforedit, '0')}`,
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addRegarding = (container, row) => {
        const regarding = container.append(block_regarding)[0];
        regarding.setAttributes({
            ...regarding.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addIframe = (container, row) => {
        const iframe = container.append(block_iframe)[0];
        iframe.setAttributes({
            ...iframe.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            url: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.url, '')}`,
            parameters: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.passparameters, '0')}`,
            security: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.security, '0')}`,
            scrolling: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.scrolling, '0')}`,
            border: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.border, '0')}`,
            mobile: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.showonmobileclient, '0')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addDropdown = (container, row) => {
        const dropdown = container.append(block_dropdown)[0];
        dropdown.setAttributes({
            ...dropdown.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            dropdowntype: getDropdownType(row?.cell?.control?.$?.classid),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addOptionSet = async (container, row) => {
        const optionset = container.append(block_optionset)[0];
        const optionSetId = Helper.cleanGUID(row?.cell?.control?.parameters?.optionsetid).toLowerCase();
        const emptyGuid = Helper.cleanGUID(GUID.EMPTY).toLowerCase();
        const baseAttrs = {
            ...optionset.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            optionsettype: getOptionSetType(row?.cell?.control?.$?.classid),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        };

        if (optionSetId === emptyGuid) {
            optionset.setAttributes({ ...baseAttrs, dynamic: '1' });
        } else {
            const logicalType = (await Crm.IsGlobalOptionSet(row?.cell?.control?.parameters?.optionsetname)) ? '0' : '1';
            if (logicalType === '0') {
                optionset.setAttributes({
                    ...baseAttrs,
                    dynamic: '0',
                    logicaltype: '0',
                    optionsetname: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.optionsetname, '-1')}`,
                    default: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.defaultvalue, -1)}`,
                });
            } else {
                const data = await Crm.ParseLocalOptionSet(row?.cell?.control?.parameters?.optionsetname);
                optionset.setAttributes({
                    ...baseAttrs,
                    dynamic: '0',
                    logicaltype: '1',
                    entitylogicalname01: `${Helper.toStringWithDefault(data?.entity_logical_name, '')}`,
                    optionsetname: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.optionsetname, '-1')}`,
                    default: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.defaultvalue, -1)}`,
                });
            }
        }
    };

    const addTwoOptions = async (container, row) => {
        const twooptions = container.append(block_twooptions)[0];
        const data = await Crm.ParseLocalOptionSet(row?.cell?.control?.parameters?.optionsetname);
        twooptions.setAttributes({
            ...twooptions.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            twooptionstype: getTwoOptionsType(row?.cell?.control?.$?.classid, getControlName(row)),
            entitylogicalname01: `${Helper.toStringWithDefault(data?.entity_logical_name, '')}`,
            optionsetname: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.optionsetname, '')}`,
            default: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.defaultvalue, -1)}`,
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addSubgrid = (container, row) => {
        const subgrid = container.append(block_subgrid)[0];
        subgrid.setAttributes({
            ...subgrid.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            entitylogicalname: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.targetentitytype, '')}`,
            viewids: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.viewids, '')}`,
            perpage: `${Helper.toNumberWithDefault(row?.cell?.control?.parameters?.recordsperpage, 5)}`,
            contextual: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.enablecontextualactions, '0')}`,
            quickfind: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.enablequickfind, '0')}`,
            viewpicker: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.enableviewpicker, '0')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addChart = (container, row) => {
        const chart = container.append(block_chart)[0];
        chart.setAttributes({
            ...chart.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            entitylogicalname: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.targetentitytype, '')}`,
            viewids: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.viewids, '')}`,
            visualizationid: `${Helper.toStringWithDefault(row?.cell?.control?.parameters?.visualizationid, '')}`,
            chartpicker: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.enablechartpicker, '0')}`,
            viewpicker: `${Helper.to01WithDefault(row?.cell?.control?.parameters?.enableviewpicker, '0')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addRichTextBox = (container, row) => {
        const customControl = getCustomControl(row);
        const rtb = container.append(block_rich_text_box)[0];
        rtb.setAttributes({
            ...rtb.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            lib: `${Helper.toStringWithDefault(customControl?.parameters?.configurl?._, '')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
        });
    };

    const addEntityOptionSet = (container, row) => {
        const customControl = getCustomControl(row);
        const entity_optionset = container.append(block_entity_optionset)[0];
        entity_optionset.setAttributes({
            ...entity_optionset.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            required: `${Helper.to01WithDefault(row?.cell?.control?.$?.isrequired, '0')}`,
            disabled: `${Helper.to01WithDefault(row?.cell?.control?.$?.disabled, '0')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_entitylogicalname: `${Helper.toStringWithDefault(customControl?.parameters?.value?._, '')}`,
        });
    };

    const addAdvFind = (container, row) => {
        const customControl = getCustomControl(row);
        const advfind = container.append(block_advfind)[0];
        advfind.setAttributes({
            ...advfind.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_fetchxml: `${Helper.toStringWithDefault(customControl?.parameters?.fetchxml?._, '')}`,
            para_entitylogicalname: `${Helper.toStringWithDefault(customControl?.parameters?.entitylogicalname?._, '')}`,
            para_validationerrormessage: `${Helper.toStringWithDefault(customControl?.parameters?.validationerrormessage?._, '')}`,
            para_isvalid: `${Helper.toStringWithDefault(customControl?.parameters?.isvalid?._, '')}`,
        });
    };

    const addAdvFindResult = (container, row) => {
        const customControl = getCustomControl(row);
        const advfind_result = container.append(block_advfind_result)[0];
        advfind_result.setAttributes({
            ...advfind_result.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_fetchxml: `${Helper.toStringWithDefault(customControl?.parameters?.fetchxml?._, '')}`,
            para_entitylogicalname: `${Helper.toStringWithDefault(customControl?.parameters?.entitylogicalname?._, '')}`,
            para_layout_xml: `${Helper.toStringWithDefault(customControl?.parameters?.layoutxml?._, '')}`,
            para_selected_records: `${Helper.toStringWithDefault(customControl?.parameters?.selectedrecords?._, '')}`,
        });
    };

    const addUpload = (container, row) => {
        const customControl = getCustomControl(row);
        const upload = container.append(block_upload)[0];
        upload.setAttributes({
            ...upload.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_attachment_file_name: `${Helper.toStringWithDefault(customControl?.parameters?.filename?._, '')}`,
            para_uploaded_file_size: `${Helper.toStringWithDefault(customControl?.parameters?.size?._, '')}`,
        });
    };

    const addAdvFindAndResult = (container, row) => {
        const customControl = getCustomControl(row);
        const advfind_and_result = container.append(block_advfind_and_result)[0];
        advfind_and_result.setAttributes({
            ...advfind_and_result.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            rows: Helper.toNumberWithDefault(row?.cell?.$?.rowspan, 1),
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_fetchxml: `${Helper.toStringWithDefault(customControl?.parameters?.fetchxml?._, '')}`,
            para_entitylogicalname: `${Helper.toStringWithDefault(customControl?.parameters?.entitylogicalname?._, '')}`,
        });
    };

    const addMultiselectLookup = (container, row) => {
        const customControl = getCustomControl(row);
        const multiselectlookup = container.append(block_multiselect_lookup)[0];
        multiselectlookup.setAttributes({
            ...multiselectlookup.getAttributes(),
            id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            label: `${Helper.toStringWithDefault(row?.cell?.labels?.label?.$?.description, '')}`,
            visible: `${Helper.to01WithDefault(row?.cell?.$?.visible, '1')}`,
            para_targetentities: `${Helper.toStringWithDefault(customControl?.parameters?.targetentities?._, '')}`,
            para_selectedentities: `${Helper.toStringWithDefault(customControl?.parameters?.selectedentities?._, '')}`,
            para_isdisabled: `${Helper.toStringWithDefault(customControl?.parameters?.isdisabled?._, '')}`,
            para_disablemru: `${Helper.toStringWithDefault(customControl?.parameters?.disablemru?._, '')}`,
        });
    };

    const addUnknown = (container, row) => {
        const unknown = container.append(block_unknown)[0];
        const rowBuilder = new xml2js.Builder({ headless: true, rootName: 'row' });
        const xml = xmlFormat.minify(rowBuilder.buildObject(row));

        const controlDescription = getControlDescription(row);
        let control_description = '';
        if (controlDescription) {
            const cdBuilder = new xml2js.Builder({ headless: true, rootName: 'controlDescription' });
            control_description = xmlFormat.minify(cdBuilder.buildObject(controlDescription));
        }

        unknown.setAttributes({
            ...unknown.getAttributes(),
            logicalname: `${Helper.toStringWithDefault(row?.cell?.control?.$?.id, '')}`,
            row: xml,
            control_description,
        });
    };

    editor.runCommand('core:canvas-clear');
    editor.addComponents(Const.OpenDDB);
    const metadata_c = editor.getComponents().find((c) => c.attributes.type === 'MetadataComponent');

    if (formparameters && metadata_c) {
        Helper.toArray(formparameters?.querystringparameter).forEach((parameter) => {
            if (!Helper.isEmpty(parameter)) addParameter(metadata_c, parameter);
        });
    }

    const eventList = Helper.toArray(events?.event);
    if (events && metadata_c) {
        eventList.forEach((event) => {
            if (!Helper.isEmpty(event)) addEvent(metadata_c, event);
        });
    }

    if (metadata_c) {
        const event_onload = eventList.find((event) => event?.$?.name?.toLowerCase() === 'onload');
        const onLoadHandlerId = getFirstHandler(event_onload)?.$?.handlerUniqueId;
        metadata_c.setAttributes({
            ...metadata_c.getAttributes(),
            logicalname: `${Helper.toStringWithDefault(output.logicalname, '')}`,
            languagecode: `${Helper.toStringWithDefault(output.languagecode, '1033')}`,
            description: `${Helper.toStringWithDefault(output.description, '')}`,
            fulldescription: `${Helper.toStringWithDefault(output.fulldescription, '')}`,
            eventid: onLoadHandlerId ? Helper.cleanGUID(onLoadHandlerId).toUpperCase() : '',
        });
    }

    if (clientresources && metadata_c) {
        Helper.toArray(clientresources?.internalresources?.clientincludes?.internaljscriptfile).forEach((javascript) => {
            if (!Helper.isEmpty(javascript)) addJavascript(metadata_c, javascript);
        });
    }

    if (header) {
        const header_c = editor.getComponents().find((c) => c.attributes.type === 'HeaderComponent');
        if (header_c) {
            header_c.setAttributes({
                ...header_c.getAttributes(),
                id: Helper.cleanGUIDWithDefaultNewGuid(header?.$?.id),
            });
            Helper.toArray(header?.rows?.row).forEach((row) => {
                if (!Helper.isEmpty(row)) addLabel(header_c, row);
            });
        }
    }

    const asyncTasks = [];
    if (tabs) {
        const tabs_c = editor.getComponents().find((x) => x.attributes.type === 'TabsComponent');
        if (tabs_c) {
            Helper.toArray(tabs?.tab).forEach((tab) => {
                const tab_c = addTab(tabs_c, tab);
                if (tab?.tabheader) {
                    const tabheader_c = addTabHeader(tab_c, tab);
                    Helper.toArray(tab?.tabheader?.rows?.row).forEach((row) => {
                        if (!Helper.isEmpty(row)) addLabel(tabheader_c, row);
                    });
                }
                if (tab?.columns) {
                    Helper.toArray(tab?.columns?.column).forEach((column) => {
                        Helper.toArray(column?.sections?.section).forEach((section) => {
                            const sections_c = tab_c.findType('SectionsComponent')[0];
                            const section_c = addSection(sections_c, section);
                            Helper.toArray(section?.rows?.row)
                                .filter((row) => Boolean(row?.cell?.control))
                                .forEach((row) => {
                                    const classid = row?.cell?.control?.$?.classid?.toLowerCase();
                                    switch (classid) {
                                        case GUID.LABEL.toLowerCase():
                                            addLabel(section_c, row);
                                            break;
                                        case GUID.SLT_TEXT.toLowerCase():
                                        case GUID.SLT_EMAIL.toLowerCase():
                                        case GUID.SLT_URL.toLowerCase():
                                        case GUID.SLT_TICKER_SYMBOL.toLowerCase():
                                            addTextBox(section_c, row);
                                            break;
                                        case GUID.SLT_TEXT_AREA.toLowerCase():
                                            addTextArea(section_c, row);
                                            break;
                                        case GUID.DATETIME.toLowerCase():
                                            addDateTime(section_c, row);
                                            break;
                                        case GUID.NUMBER_CURRENCY.toLowerCase():
                                        case GUID.NUMBER_DECIMAL_NUMBER.toLowerCase():
                                        case GUID.NUMBER_FLOATING_POINT_NUMBER.toLowerCase():
                                        case GUID.NUMBER_WHOLE_NUMBER.toLowerCase():
                                            addNumber(section_c, row);
                                            break;
                                        case GUID.LOOKUP.toLowerCase():
                                            addLookup(section_c, row);
                                            break;
                                        case GUID.REGARDING.toLowerCase():
                                            addRegarding(section_c, row);
                                            break;
                                        case GUID.IFRAME.toLowerCase():
                                            addIframe(section_c, row);
                                            break;
                                        case GUID.DROPDOWN_DURATION.toLowerCase():
                                        case GUID.DROPDOWN_LANGUAGE.toLowerCase():
                                        case GUID.DROPDOWN_TIMEZONE.toLowerCase():
                                            addDropdown(section_c, row);
                                            break;
                                        case GUID.OPTIONSET_MULTISELECT_OPTIONSET.toLowerCase():
                                        case GUID.OPTIONSET_OPTIONSET.toLowerCase():
                                            asyncTasks.push(addOptionSet(section_c, row));
                                            break;
                                        case GUID.TWOOPTIONS_CHECKBOX.toLowerCase():
                                        case GUID.TWOOPTIONS_DROPDOWN.toLowerCase():
                                            asyncTasks.push(addTwoOptions(section_c, row));
                                            break;
                                        case GUID.SUBGRID_CHART.toLowerCase():
                                            if (Helper.isEmpty(row?.cell?.control?.parameters?.visualizationid)) {
                                                addSubgrid(section_c, row);
                                            } else {
                                                addChart(section_c, row);
                                            }
                                            break;
                                        case GUID.PLACE_HOLDER_CONTROL.toLowerCase(): {
                                            const controlName = getControlName(row);
                                            switch (controlName) {
                                                case ControlName.MscrmControls_RichTextEditor_RichTextEditorControl:
                                                    addRichTextBox(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_FieldControls_EntityOptionSetControl:
                                                    addEntityOptionSet(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_ConditionBuilder_ConditionBuilderControl:
                                                    addAdvFind(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_Grid_FetchXmlResultsViewer:
                                                    addAdvFindResult(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_FieldControls_FileUploaderControl:
                                                    addUpload(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_RollupQuery_RollupQueryEditorControl:
                                                    addAdvFindAndResult(section_c, row);
                                                    break;
                                                case ControlName.MscrmControls_AppCommon_PartyListWrapper:
                                                    addMultiselectLookup(section_c, row);
                                                    break;
                                                default:
                                                    addUnknown(section_c, row);
                                                    break;
                                            }
                                            break;
                                        }
                                        default:
                                            addUnknown(section_c, row);
                                            break;
                                    }
                                });
                        });
                    });
                }
                if (tab?.tabfooter) {
                    const tabfooter_c = addTabFooter(tab_c, tab);
                    Helper.toArray(tab?.tabfooter?.rows?.row).forEach((row) => {
                        Helper.toArray(row?.cell).forEach((cell) => {
                            const event_onclick = eventList.find(
                                (x) =>
                                    x?.$?.name?.toLowerCase() === 'onclick' &&
                                    Helper.toStringWithDefault(x?.$?.attribute, '') === Helper.toStringWithDefault(cell?.control?.$?.id, '')
                            );
                            addButton(tabfooter_c, cell, event_onclick);
                        });
                    });
                }
            });
        }
    }

    if (footer) {
        const footer_c = editor.addComponents(block_footer)[0];
        footer_c.setAttributes({
            ...footer_c.getAttributes(),
            id: Helper.cleanGUIDWithDefaultNewGuid(footer?.$?.id),
        });
        Helper.toArray(footer?.rows?.row).forEach((row) => {
            Helper.toArray(row?.cell).forEach((cell) => {
                const event_onclick = eventList.find(
                    (x) =>
                        x?.$?.name?.toLowerCase() === 'onclick' &&
                        Helper.toStringWithDefault(x?.$?.attribute, '') === Helper.toStringWithDefault(cell?.control?.$?.id, '')
                );
                addButton(footer_c, cell, event_onclick);
            });
        });
    }

    await Promise.all(asyncTasks);
    Crm.HideProcessing();
}

export default function registerOpenCommand(editor) {
    editor.Commands.add('command_open', {
        async run(ed) {
            setTimeout(() => { ed.stopCommand('command_open'); }, 1);
            let xrm;
            try {
                xrm = Crm.getXrm();
            } catch {
                // Standalone/offline mode: nothing to open from Dataverse
                return;
            }
            try {
                const result = await xrm.Navigation.openDialog('pl_dataversedialogbuilder_open', { position: 1, width: 400, height: 370 }, {});
                if (!result?.parameters?.pl_output) return;
                const o = JSON.parse(result.parameters.pl_output);
                if (o.ClickButton === 'Ok') {
                    Crm.ShowProcessing('Loading ...');
                    const output = await Crm.GetForm(o.FormId);
                    sessionStorage.setItem('pl_dataversedialogbuilder_open', JSON.stringify(output));
                    await loadForm(ed, output);
                }
            } catch (err) {
                Crm.HideProcessing();
                Crm.ShowAlert(err?.message || 'Failed to open dialog.');
            }
        },
        stop(ed) {
            ed.Panels.getButton('options_left', 'button_open')?.set('active', false);
        },
    });
}
