import xmlFormat from 'xml-formatter';
import { parseXmlToObject, serializeXmlNode } from '../xmlParser';
import Helper from '../helper';
import * as Const from '../const';
import * as Crm from '../crm';
import * as GUID from '../guid';
import * as ControlName from '../controlname';
import { parseControlDescriptionToPcfConfig, serializePcfConfig } from '../pcf';

export function buildControlDescriptionMap(controldescriptions) {
    const map = new Map();
    Helper.toArray(controldescriptions?.controldescription).forEach((cd) => {
        const key = Helper.cleanGUID(cd?.$?.forControl).toLowerCase();
        if (key) map.set(key, cd);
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
            return ControlName.MscrmControls_FieldControls_PhoneNumberControl === controlName ? 'Phone' : 'Text';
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
            return ControlName.MscrmControls_FieldControls_ToggleControl === controlName ? 'Toggle' : 'Checkbox';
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

const str = (v, def = '') => `${Helper.toStringWithDefault(v, def)}`;
const bit = (v, def = '0') => `${Helper.to01WithDefault(v, def)}`;
const num = (v, def = 1) => Helper.toNumberWithDefault(v, def);

const BLOCK_TAB = `<fieldset class="DDBTab"><legend>Tab</legend><fieldset class="DDBSections"><legend>Sections</legend></fieldset></fieldset>`;
const BLOCK_UNKNOWN = `<div class='DDBControlUnknown'><div class='DDBControlLabel'></div><div class='DDBControlControl'></div></div>`;

export async function loadForm(editor, output) {
    const result = parseXmlToObject(output.formxml);
    const { clientresources, controldescriptions, events, formparameters, header, tabs, footer } = result.form || {};

    const cdMap = buildControlDescriptionMap(controldescriptions);
    const getControlDescription = (row) => {
        const key = Helper.cleanGUID(row?.cell?.control?.$?.uniqueid).toLowerCase();
        return key ? cdMap.get(key) : undefined;
    };
    const getCustomControl = (row) => getFirstCustomControl(getControlDescription(row));
    const getControlName = (row) => getCustomControl(row)?.$?.name ?? '';

    const blockHtml = (id) => {
        if (id === '__tab__') return BLOCK_TAB;
        if (id === '__unknown__') return BLOCK_UNKNOWN;
        return editor.Blocks.get(id).attributes.content;
    };

    const appendBlock = (container, blockId, attrs, opts) => {
        const comp = container.append(blockHtml(blockId), opts)[0];
        comp.setAttributes({ ...comp.getAttributes(), ...attrs });
        return comp;
    };

    const baseRow = (row) => ({
        id: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.$?.id)}`,
        uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(row?.cell?.control?.$?.uniqueid)}`,
        logicalname: str(row?.cell?.control?.$?.id),
        label: str(row?.cell?.labels?.label?.$?.description),
        visible: bit(row?.cell?.$?.visible, '1'),
    });

    const rowFlags = (row) => ({
        required: bit(row?.cell?.control?.$?.isrequired, '0'),
        disabled: bit(row?.cell?.control?.$?.disabled, '0'),
    });

    const extractPcfAttrs = (row, ignoreNames = []) => {
        const cd = getControlDescription(row);
        if (!cd) return {};
        const cfg = parseControlDescriptionToPcfConfig(cd, str(row?.cell?.control?.$?.id));
        if (!cfg || ignoreNames.includes(cfg.name)) return {};
        return { pcf_name: cfg.name, pcf_config: serializePcfConfig(cfg) };
    };

    const addLabel = (container, row) => appendBlock(container, 'block_label', {
        ...baseRow(row),
        rows: num(row?.cell?.$?.rowspan, 1),
        istitle: bit(row?.cell?.control?.parameters?.istitle, '0'),
    });

    const addButton = (container, cell, event) => {
        const handlerUniqueId = getFirstHandler(event)?.$?.handlerUniqueId;
        appendBlock(container, 'block_button', {
            id: `${Helper.cleanGUIDWithDefaultNewGuid(cell?.$?.id)}`,
            uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(cell?.control?.$?.uniqueid)}`,
            logicalname: str(cell?.control?.$?.id),
            label: str(cell?.labels?.label?.$?.description),
            disabled: bit(cell?.control?.$?.disabled, '0'),
            visible: bit(cell?.$?.visible, '1'),
            eventid: handlerUniqueId ? Helper.cleanGUID(handlerUniqueId).toUpperCase() : '',
        });
    };

    const appendFooterButtons = (container, footerNode, eventList) => {
        Helper.toArray(footerNode?.rows?.row).forEach((row) => {
            Helper.toArray(row?.cell).forEach((cell) => {
                const eventOnClick = eventList.find(
                    (x) => x?.$?.name?.toLowerCase() === 'onclick' && str(x?.$?.attribute) === str(cell?.control?.$?.id)
                );
                addButton(container, cell, eventOnClick);
            });
        });
    };

    const addEvent = (container, event) => {
        const handlers = event?.handlers ?? event?.internalhandlers;
        Helper.toArray(handlers?.handler).forEach((handler) => {
            appendBlock(container, 'block_event', {
                uniqueid: `${Helper.cleanGUIDWithDefaultNewGuid(handler?.$?.handlerUniqueId)}`,
                eventtype: str(event?.$?.name?.toLowerCase()),
                lib: stripWebresourcePrefix(str(handler?.$?.libraryName)),
                func: str(handler?.$?.functionName),
                context: bit(handler?.$?.passExecutionContext, '1'),
                parameters: str(handler?.$?.parameters),
            });
        });
    };

    const addLookup = (container, row) => {
        const p = row?.cell?.control?.parameters;
        const views = Helper.toArray(p?.targetentities?.targetentity);
        const entityAttrs = {};
        for (let i = 0; i < 5; i++) {
            const suffix = `0${i + 1}`;
            entityAttrs[`entitylogicalname${suffix}`] = str(views[i]?.entitylogicalname);
            entityAttrs[`viewid${suffix}`] = i === 0 ? str(p?.availableviewids) : str(views[i]?.defaultviewid);
        }
        appendBlock(container, 'block_lookup', {
            ...baseRow(row),
            ...entityAttrs,
            disableviewpicker: bit(p?.disableviewpicker, '0'),
            disablequickfind: bit(p?.disablequickfind, '0'),
            disablemru: bit(p?.disablemru, '0'),
            autoresolve: bit(p?.autoresolve, '0'),
            usemainformdialogforcreate: bit(p?.usemainformdialogforcreate, '0'),
            usemainformdialogforedit: bit(p?.usemainformdialogforedit, '0'),
            ...rowFlags(row),
            ...extractPcfAttrs(row),
        });
    };

    const addOptionSet = async (container, row) => {
        const optionset = container.append(blockHtml('block_optionset'))[0];
        const p = row?.cell?.control?.parameters;
        const optionSetId = Helper.cleanGUID(p?.optionsetid).toLowerCase();
        const emptyGuid = Helper.cleanGUID(GUID.EMPTY).toLowerCase();
        const baseAttrs = {
            ...optionset.getAttributes(),
            ...baseRow(row),
            optionsettype: getOptionSetType(row?.cell?.control?.$?.classid),
            ...rowFlags(row),
            ...extractPcfAttrs(row),
        };
        if (optionSetId === emptyGuid) {
            optionset.setAttributes({ ...baseAttrs, dynamic: '1' });
        } else {
            const isGlobal = await Crm.IsGlobalOptionSet(p?.optionsetname);
            const localData = isGlobal ? null : await Crm.ParseLocalOptionSet(p?.optionsetname);
            optionset.setAttributes({
                ...baseAttrs,
                dynamic: '0',
                logicaltype: isGlobal ? '0' : '1',
                ...(localData ? { entitylogicalname01: str(localData?.entity_logical_name) } : {}),
                optionsetname: str(p?.optionsetname, '-1'),
                default: `${num(p?.defaultvalue, -1)}`,
            });
        }
    };

    const addTwoOptions = async (container, row) => {
        const p = row?.cell?.control?.parameters;
        const twooptions = container.append(blockHtml('block_twooptions'))[0];
        const data = await Crm.ParseLocalOptionSet(p?.optionsetname);
        twooptions.setAttributes({
            ...twooptions.getAttributes(),
            ...baseRow(row),
            twooptionstype: getTwoOptionsType(row?.cell?.control?.$?.classid, getControlName(row)),
            entitylogicalname01: str(data?.entity_logical_name),
            optionsetname: str(p?.optionsetname),
            default: `${num(p?.defaultvalue, -1)}`,
            ...rowFlags(row),
            ...extractPcfAttrs(row, [ControlName.MscrmControls_FieldControls_ToggleControl]),
        });
    };

    const addUnknown = (container, row) => {
        const rawRowXml = serializeXmlNode(row);
        const rawCdXml = serializeXmlNode(getControlDescription(row));
        appendBlock(container, '__unknown__', {
            logicalname: str(row?.cell?.control?.$?.id),
            row: rawRowXml ? xmlFormat.minify(rawRowXml) : '',
            control_description: rawCdXml ? xmlFormat.minify(rawCdXml) : '',
        });
    };

    const customControlHandlers = {
        [ControlName.MscrmControls_RichTextEditor_RichTextEditorControl]: (c, row, cc) => appendBlock(c, 'block_rich_text_box', {
            ...baseRow(row),
            lib: str(cc?.parameters?.configurl?._),
            rows: num(row?.cell?.$?.rowspan, 1),
            ...rowFlags(row),
        }),
        [ControlName.MscrmControls_FieldControls_EntityOptionSetControl]: (c, row, cc) => appendBlock(c, 'block_entity_optionset', {
            ...baseRow(row),
            ...rowFlags(row),
            para_entitylogicalname: str(cc?.parameters?.value?._),
        }),
        [ControlName.MscrmControls_ConditionBuilder_ConditionBuilderControl]: (c, row, cc) => appendBlock(c, 'block_advfind', {
            ...baseRow(row),
            para_fetchxml: str(cc?.parameters?.fetchxml?._),
            para_entitylogicalname: str(cc?.parameters?.entitylogicalname?._),
            para_validationerrormessage: str(cc?.parameters?.validationerrormessage?._),
            para_isvalid: str(cc?.parameters?.isvalid?._),
        }),
        [ControlName.MscrmControls_Grid_FetchXmlResultsViewer]: (c, row, cc) => appendBlock(c, 'block_advfind_result', {
            ...baseRow(row),
            rows: num(row?.cell?.$?.rowspan, 1),
            para_fetchxml: str(cc?.parameters?.fetchxml?._),
            para_entitylogicalname: str(cc?.parameters?.entitylogicalname?._),
            para_layout_xml: str(cc?.parameters?.layoutxml?._),
            para_selected_records: str(cc?.parameters?.selectedrecords?._),
        }),
        [ControlName.MscrmControls_FieldControls_FileUploaderControl]: (c, row, cc) => appendBlock(c, 'block_upload', {
            ...baseRow(row),
            para_attachment_file_name: str(cc?.parameters?.filename?._),
            para_uploaded_file_size: str(cc?.parameters?.size?._),
        }),
        [ControlName.MscrmControls_RollupQuery_RollupQueryEditorControl]: (c, row, cc) => appendBlock(c, 'block_advfind_and_result', {
            ...baseRow(row),
            rows: num(row?.cell?.$?.rowspan, 1),
            para_fetchxml: str(cc?.parameters?.fetchxml?._),
            para_entitylogicalname: str(cc?.parameters?.entitylogicalname?._),
        }),
        [ControlName.MscrmControls_AppCommon_PartyListWrapper]: (c, row, cc) => appendBlock(c, 'block_multiselect_lookup', {
            ...baseRow(row),
            para_targetentities: str(cc?.parameters?.targetentities?._),
            para_selectedentities: str(cc?.parameters?.selectedentities?._),
            para_isdisabled: str(cc?.parameters?.isdisabled?._),
            para_disablemru: str(cc?.parameters?.disablemru?._),
        }),
    };

    editor.runCommand('core:canvas-clear');
    editor.addComponents(Const.OpenDDB);
    const metadataComp = editor.getComponents().find((c) => c.attributes.type === 'MetadataComponent');

    if (formparameters && metadataComp) {
        Helper.toArray(formparameters?.querystringparameter).forEach((parameter) => {
            if (!Helper.isEmpty(parameter)) {
                appendBlock(metadataComp, 'block_parameter', {
                    logicalname: str(parameter?.$?.name),
                    parametertype: str(parameter?.$?.type, 'SafeString'),
                });
            }
        });
    }

    const eventList = Helper.toArray(events?.event);
    if (events && metadataComp) {
        eventList.forEach((event) => {
            if (!Helper.isEmpty(event)) addEvent(metadataComp, event);
        });
    }

    if (metadataComp) {
        const onLoadEvent = eventList.find((event) => event?.$?.name?.toLowerCase() === 'onload');
        const onLoadHandlerId = getFirstHandler(onLoadEvent)?.$?.handlerUniqueId;
        metadataComp.setAttributes({
            ...metadataComp.getAttributes(),
            logicalname: str(output.logicalname),
            languagecode: str(output.languagecode, '1033'),
            description: str(output.description),
            fulldescription: str(output.fulldescription),
            eventid: onLoadHandlerId ? Helper.cleanGUID(onLoadHandlerId).toUpperCase() : '',
        });
    }

    if (clientresources && metadataComp) {
        Helper.toArray(clientresources?.internalresources?.clientincludes?.internaljscriptfile).forEach((js) => {
            if (!Helper.isEmpty(js)) {
                appendBlock(metadataComp, 'block_javascript', { lib: stripWebresourcePrefix(str(js?.$?.src)) });
            }
        });
    }

    if (header) {
        const headerComp = editor.getComponents().find((c) => c.attributes.type === 'HeaderComponent');
        if (headerComp) {
            headerComp.setAttributes({ ...headerComp.getAttributes(), id: `${Helper.cleanGUIDWithDefaultNewGuid(header?.$?.id)}` });
            Helper.toArray(header?.rows?.row).forEach((row) => {
                if (!Helper.isEmpty(row)) addLabel(headerComp, row);
            });
        }
    }

    const asyncTasks = [];
    const dispatchRow = (sectionComp, row) => {
        const classid = row?.cell?.control?.$?.classid?.toLowerCase();
        const p = row?.cell?.control?.parameters;
        switch (classid) {
            case GUID.LABEL.toLowerCase():
                return addLabel(sectionComp, row);
            case GUID.SLT_TEXT.toLowerCase():
            case GUID.SLT_EMAIL.toLowerCase():
            case GUID.SLT_URL.toLowerCase():
            case GUID.SLT_TICKER_SYMBOL.toLowerCase():
                return appendBlock(sectionComp, 'block_textbox', {
                    ...baseRow(row),
                    textboxtype: getTextBoxType(row?.cell?.control?.$?.classid, getControlName(row)),
                    maxlength: `${num(p?.maxlength, 100)}`,
                    ...rowFlags(row),
                    ...extractPcfAttrs(row, [ControlName.MscrmControls_FieldControls_PhoneNumberControl]),
                });
            case GUID.SLT_TEXT_AREA.toLowerCase():
                return appendBlock(sectionComp, 'block_textarea', {
                    ...baseRow(row),
                    maxlength: `${num(p?.maxlength, 100)}`,
                    rows: num(row?.cell?.$?.rowspan, 1),
                    ...rowFlags(row),
                    ...extractPcfAttrs(row),
                });
            case GUID.DATETIME.toLowerCase(): {
                const datetimetype = p?.format === 'Date'
                    ? 'Date'
                    : (ControlName.MscrmControls_FieldControls_TimeControl === getControlName(row) ? 'Time' : 'DateAndTime');
                return appendBlock(sectionComp, 'block_datetime', {
                    ...baseRow(row),
                    datetimetype,
                    ...rowFlags(row),
                    ...extractPcfAttrs(row, [ControlName.MscrmControls_FieldControls_TimeControl]),
                });
            }
            case GUID.NUMBER_CURRENCY.toLowerCase():
            case GUID.NUMBER_DECIMAL_NUMBER.toLowerCase():
            case GUID.NUMBER_FLOATING_POINT_NUMBER.toLowerCase():
            case GUID.NUMBER_WHOLE_NUMBER.toLowerCase():
                return appendBlock(sectionComp, 'block_number', {
                    ...baseRow(row),
                    numbertype: getNumberType(row?.cell?.control?.$?.classid),
                    ...rowFlags(row),
                    minvalue: num(p?.minvalue, 0),
                    maxvalue: num(p?.maxvalue, 0),
                    precision: num(p?.precision, 0),
                    ...extractPcfAttrs(row),
                });
            case GUID.LOOKUP.toLowerCase():
                return addLookup(sectionComp, row);
            case GUID.REGARDING.toLowerCase():
                return appendBlock(sectionComp, 'block_regarding', { ...baseRow(row), ...rowFlags(row) });
            case GUID.IFRAME.toLowerCase():
                return appendBlock(sectionComp, 'block_iframe', {
                    ...baseRow(row),
                    url: str(p?.url),
                    parameters: bit(p?.passparameters, '0'),
                    security: bit(p?.security, '0'),
                    scrolling: bit(p?.scrolling, '0'),
                    border: bit(p?.border, '0'),
                    mobile: bit(p?.showonmobileclient, '0'),
                    rows: num(row?.cell?.$?.rowspan, 1),
                });
            case GUID.DROPDOWN_DURATION.toLowerCase():
            case GUID.DROPDOWN_LANGUAGE.toLowerCase():
            case GUID.DROPDOWN_TIMEZONE.toLowerCase():
                return appendBlock(sectionComp, 'block_dropdown', {
                    ...baseRow(row),
                    dropdowntype: getDropdownType(row?.cell?.control?.$?.classid),
                    ...rowFlags(row),
                    ...extractPcfAttrs(row),
                });
            case GUID.OPTIONSET_MULTISELECT_OPTIONSET.toLowerCase():
            case GUID.OPTIONSET_OPTIONSET.toLowerCase():
                return asyncTasks.push(addOptionSet(sectionComp, row));
            case GUID.TWOOPTIONS_CHECKBOX.toLowerCase():
            case GUID.TWOOPTIONS_DROPDOWN.toLowerCase():
                return asyncTasks.push(addTwoOptions(sectionComp, row));
            case GUID.SUBGRID_CHART.toLowerCase():
                return Helper.isEmpty(p?.visualizationid)
                    ? appendBlock(sectionComp, 'block_subgrid', {
                        ...baseRow(row),
                        entitylogicalname: str(p?.targetentitytype),
                        viewids: str(p?.viewids),
                        perpage: `${num(p?.recordsperpage, 5)}`,
                        contextual: bit(p?.enablecontextualactions, '0'),
                        quickfind: bit(p?.enablequickfind, '0'),
                        viewpicker: bit(p?.enableviewpicker, '0'),
                        rows: num(row?.cell?.$?.rowspan, 1),
                        ...extractPcfAttrs(row),
                    })
                    : appendBlock(sectionComp, 'block_chart', {
                        ...baseRow(row),
                        entitylogicalname: str(p?.targetentitytype),
                        viewids: str(p?.viewids),
                        visualizationid: str(p?.visualizationid),
                        chartpicker: bit(p?.enablechartpicker, '0'),
                        viewpicker: bit(p?.enableviewpicker, '0'),
                        rows: num(row?.cell?.$?.rowspan, 1),
                    });
            case GUID.PLACE_HOLDER_CONTROL.toLowerCase(): {
                const handler = customControlHandlers[getControlName(row)];
                if (handler) return handler(sectionComp, row, getCustomControl(row));
                const pcfAttrs = extractPcfAttrs(row);
                if (pcfAttrs.pcf_name) {
                    return appendBlock(sectionComp, 'block_custom_pcf', {
                        ...baseRow(row),
                        rows: num(row?.cell?.$?.rowspan, 1),
                        ...pcfAttrs,
                    });
                }
                return addUnknown(sectionComp, row);
            }
            default:
                return addUnknown(sectionComp, row);
        }
    };

    if (tabs) {
        const tabsComp = editor.getComponents().find((x) => x.attributes.type === 'TabsComponent');
        if (tabsComp) {
            Helper.toArray(tabs?.tab).forEach((tab) => {
                const tabComp = appendBlock(tabsComp, '__tab__', {
                    id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.$?.id)}`,
                    logicalname: str(tab?.$?.name),
                });
                if (tab?.tabheader) {
                    const thComp = appendBlock(tabComp, 'block_tabheader', { id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.tabheader?.$?.id)}` }, { at: 0 });
                    Helper.toArray(tab?.tabheader?.rows?.row).forEach((row) => {
                        if (!Helper.isEmpty(row)) addLabel(thComp, row);
                    });
                }
                if (tab?.columns) {
                    const sectionsComp = tabComp.findType('SectionsComponent')[0];
                    Helper.toArray(tab?.columns?.column).forEach((column) => {
                        Helper.toArray(column?.sections?.section).forEach((section) => {
                            const sectionComp = appendBlock(sectionsComp, 'block_section', {
                                id: `${Helper.cleanGUIDWithDefaultNewGuid(section?.$?.id)}`,
                                logicalname: str(section?.$?.name),
                                label: str(section?.labels?.label?.$?.description),
                                labelwidth: `${num(section?.$?.labelwidth, 115)}`,
                                alignment: str(section?.$?.celllabelalignment, 'Left'),
                                position: str(section?.$?.celllabelposition, 'Left'),
                                visible: bit(section?.$?.visible, '1'),
                            });
                            Helper.toArray(section?.rows?.row)
                                .filter((row) => Boolean(row?.cell?.control))
                                .forEach((row) => dispatchRow(sectionComp, row));
                        });
                    });
                }
                if (tab?.tabfooter) {
                    const tfComp = appendBlock(tabComp, 'block_tabfooter', { id: `${Helper.cleanGUIDWithDefaultNewGuid(tab?.tabfooter?.$?.id)}` });
                    appendFooterButtons(tfComp, tab.tabfooter, eventList);
                }
            });
        }
    }

    if (footer) {
        const footerComp = editor.addComponents(blockHtml('block_footer'))[0];
        footerComp.setAttributes({ ...footerComp.getAttributes(), id: `${Helper.cleanGUIDWithDefaultNewGuid(footer?.$?.id)}` });
        appendFooterButtons(footerComp, footer, eventList);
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
