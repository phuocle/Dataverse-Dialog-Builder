import * as Const from '../const';
import * as Crm from '../crm';

const DEMO_LIB = 'pl_/js/DataverseDialogBuilder2.js';

export const DEMO_TABS = [
    { key: 'label', id: 'pl_tab_label', title: 'LABEL' },
    { key: 'textbox', id: 'pl_tab_textbox', title: 'TEXTBOX' },
    { key: 'textarea', id: 'pl_tab_textarea', title: 'TEXTAREA' },
    { key: 'datetime', id: 'pl_tab_datetime', title: 'DATETIME' },
    { key: 'number', id: 'pl_tab_number', title: 'NUMBER' },
    { key: 'lookup', id: 'pl_tab_lookup', title: 'LOOKUP' },
    { key: 'regarding', id: 'pl_tab_regarding', title: 'REGARDING' },
    { key: 'iframe', id: 'pl_tab_iframe', title: 'IFRAME' },
    { key: 'dropdown', id: 'pl_tab_dropdown', title: 'DROPDOWN' },
    { key: 'optionset', id: 'pl_tab_optionset', title: 'OPTIONSET' },
    { key: 'twooptions', id: 'pl_tab_twooptions', title: 'TWOOPTIONS' },
    { key: 'subgrid', id: 'pl_tab_subgrid', title: 'SUBGRID' },
    { key: 'chart', id: 'pl_tab_chart', title: 'CHART' },
    { key: 'rtb', id: 'pl_tab_rich_text_box', title: 'RICH TEXT BOX' },
    { key: 'entity_optionset', id: 'pl_tab_entity_optionset', title: 'ENTITY OPTION SET' },
    { key: 'advfind', id: 'pl_tab_advfind', title: 'ADVANCED FIND' },
    { key: 'advfind_result', id: 'pl_tab_advfind_result', title: 'ADVANCED FIND RESULT' },
    { key: 'upload', id: 'pl_tab_upload', title: 'UPLOAD' },
    { key: 'advfind_and_result', id: 'pl_tab_advfind_and_result', title: 'ADVANCED FIND AND RESULT' },
    { key: 'multiselect_lookup', id: 'pl_tab_multiselect_lookup', title: 'MULTISELECT LOOKUP' },
];

const DEMO_PARAMETERS = [
    { logicalname: 'pl_para_fetchxml', parametertype: 'SafeString' },
    { logicalname: 'pl_para_entitylogicalname', parametertype: 'SafeString' },
    { logicalname: 'pl_para_validationerrormessage', parametertype: 'SafeString' },
    { logicalname: 'pl_para_isvalid', parametertype: 'Boolean' },
    { logicalname: 'pl_para_layout_xml', parametertype: 'SafeString' },
    { logicalname: 'pl_para_selected_records', parametertype: 'SafeString' },
    { logicalname: 'pl_para_entity_type', parametertype: 'SafeString' },
    { logicalname: 'pl_para_attachment_file_name', parametertype: 'SafeString' },
    { logicalname: 'pl_para_uploaded_file_size', parametertype: 'Integer' },
    { logicalname: 'pl_para_targetentities', parametertype: 'SafeString' },
    { logicalname: 'pl_para_selectedentities', parametertype: 'SafeString' },
    { logicalname: 'pl_para_isdisabled', parametertype: 'SafeString' },
    { logicalname: 'pl_para_disablemru', parametertype: 'SafeString' },
];

export default function registerDemoCommand(editor) {
    const commandDemo = (ed) => {
        async function createDemoDialog() {
            const block = (id) => ed.Blocks.get(id).attributes.content;
            const appendWithAttrs = (container, blockId, attrs, opts) => {
                const comp = container.append(block(blockId), opts)[0];
                comp.setAttributes({ ...comp.getAttributes(), ...attrs });
                return comp;
            };

            const [
                languagecode,
                viewid_AccountLookupView,
                viewid_ActiveAccounts,
                viewid_AllAccounts,
                visualizationid_NewAccountsByMonth,
                viewid_DisabledUsers,
                viewid_UserLookupView,
                viewid_TeamsLookupView,
            ] = await Promise.all([
                Crm.GetLanguageCode(),
                Crm.GetViewId('account', 'Account Lookup View'),
                Crm.GetViewId('account', 'Active Accounts'),
                Crm.GetViewId('account', 'All Accounts'),
                Crm.GetVisualizationId('account', 'New Accounts By Month'),
                Crm.GetViewId('systemuser', 'Disabled Users'),
                Crm.GetViewId('systemuser', 'User Lookup View'),
                Crm.GetViewId('team', 'Teams Lookup View'),
            ]);

            ed.addComponents(Const.NewDDBWithoutFooter);

            // METADATA
            const metadata = ed.getComponents().find((c) => c.attributes.type === 'MetadataComponent');
            const addEvent = (attrs) => appendWithAttrs(metadata, 'block_event', { lib: DEMO_LIB, ...attrs });

            const eventOnLoad = addEvent({ eventtype: 'onload', func: 'DataverseDialogBuilder_Demo.OnLoad' });
            metadata.setAttributes({
                ...metadata.getAttributes(),
                logicalname: 'pl_dataversedialogbuilder_demo',
                languagecode: `${languagecode}`,
                description: 'Dataverse Dialog Builder Demo',
                fulldescription: 'Show all controls and layouts that Dataverse Dialog Builder can create.',
                eventid: eventOnLoad.getAttributes().uniqueid,
            });

            DEMO_PARAMETERS.forEach((param) => appendWithAttrs(metadata, 'block_parameter', param));
            appendWithAttrs(metadata, 'block_javascript', { lib: 'pl_/js/moment-with-locales.min.js' });

            // HEADER
            const header = ed.getComponents().find((c) => c.attributes.type === 'HeaderComponent');
            appendWithAttrs(header, 'block_label', { rows: '1', label: 'Dataverse Dialog Builder', visible: '1', istitle: '1', logicalname: 'pl_header_label1' });
            appendWithAttrs(header, 'block_label', { rows: '1', label: 'v.1.2', visible: '1', istitle: '0', logicalname: 'pl_header_label2' });

            // TABS
            const totalTabs = DEMO_TABS.length;
            const tabs = ed.getComponents().find((c) => c.attributes.type === 'TabsComponent');

            const addFooterButton = (tabFooter, logicalname, label, func, parameters = '') => {
                const ev = addEvent({ eventtype: 'onclick', func, parameters });
                return appendWithAttrs(tabFooter, 'block_button', {
                    logicalname,
                    label,
                    eventid: ev.getAttributes().uniqueid,
                });
            };

            const buildTab = (idx, config) => {
                const meta = DEMO_TABS[idx];
                const tabNum = String(idx + 1).padStart(2, '0');
                const tab = idx === 0 ? tabs.findType('TabComponent')[0] : tabs.append(block('block_tab'))[0];
                tab.setAttributes({ ...tab.getAttributes(), logicalname: meta.id });

                const sectionsContainer = tab.findType('SectionsComponent')[0];
                const section1 = sectionsContainer.findType('SectionComponent')[0];
                section1.setAttributes({
                    ...section1.getAttributes(),
                    logicalname: `pl_tab${tabNum}_section1`,
                    label: config.sectionLabel ?? '',
                    labelwidth: config.labelwidth ?? 200,
                    alignment: 'Left',
                    position: 'Left',
                });

                config.populate(section1, sectionsContainer, tabNum);

                const tabHeader = tab.append(block('block_tabheader'), { at: 0 })[0];
                appendWithAttrs(tabHeader, 'block_label', {
                    rows: '1',
                    label: `${meta.title} (${idx + 1}/${totalTabs})`,
                    visible: '1',
                    disabled: '0',
                    istitle: '1',
                    logicalname: `tab${tabNum}_tabheader_label1`,
                });
                appendWithAttrs(tabHeader, 'block_label', {
                    rows: '1',
                    label: config.description,
                    visible: '1',
                    disabled: '0',
                    istitle: '0',
                    logicalname: `tab${tabNum}_tabheader_label2`,
                });
                if (config.note) {
                    appendWithAttrs(tabHeader, 'block_label', {
                        rows: '1',
                        label: config.note,
                        visible: '1',
                        disabled: '0',
                        istitle: '0',
                        logicalname: `tab${tabNum}_tabheader_label3`,
                    });
                }

                const tabFooter = tab.append(block('block_tabfooter'))[0];
                if (idx > 0) {
                    const prev = DEMO_TABS[idx - 1];
                    addFooterButton(
                        tabFooter,
                        `button_${prev.key}_previous`,
                        `Previous [${idx}] ${prev.title}`,
                        'DataverseDialogBuilder_Demo.OnClickMoveTab',
                        `'${prev.id}'`
                    );
                }
                if (config.extraButtons) {
                    config.extraButtons(tabFooter);
                }
                if (idx < totalTabs - 1) {
                    const next = DEMO_TABS[idx + 1];
                    addFooterButton(
                        tabFooter,
                        `button_${next.key}_next`,
                        `Next [${idx + 2}] ${next.title}`,
                        'DataverseDialogBuilder_Demo.OnClickMoveTab',
                        `'${next.id}'`
                    );
                }
            };

            const tabConfigs = [
                // Tab 1: LABEL + 2-column Table of Contents + Quick Jump
                {
                    sectionLabel: 'Tabs 1 - 10 & Quick Jump',
                    description: `This tab displays LABEL controls, a 2-column SECTION layout, and a Quick Jump OptionSet so you can jump directly to any of the ${totalTabs} demo tabs.`,
                    populate: (section1, sectionsContainer) => {
                        appendWithAttrs(section1, 'block_optionset', {
                            logicalname: 'pl_jump_to_tab',
                            optionsettype: 'OptionSet',
                            label: 'Jump to Tab',
                            dynamic: '1',
                            required: '0',
                        });
                        DEMO_TABS.slice(0, 10).forEach((t, i) => {
                            appendWithAttrs(section1, 'block_label', {
                                rows: '1',
                                label: `Tab ${String(i + 1).padStart(2, ' ')}/${totalTabs}: ${t.title}`,
                                visible: '1',
                                logicalname: `pl_label${i + 1}`,
                            });
                        });
                        const section2 = appendWithAttrs(sectionsContainer, 'block_section', {
                            logicalname: 'pl_tab01_section2',
                            label: 'Tabs 11 - 20',
                            labelwidth: 200,
                            alignment: 'Left',
                            position: 'Left',
                        });
                        DEMO_TABS.slice(10).forEach((t, i) => {
                            appendWithAttrs(section2, 'block_label', {
                                rows: '1',
                                label: `Tab ${i + 11}/${totalTabs}: ${t.title}`,
                                visible: '1',
                                logicalname: `pl_label${i + 11}`,
                            });
                        });
                        appendWithAttrs(section2, 'block_label', {
                            logicalname: 'pl_label_hide',
                            label: 'HIDE',
                            rows: '1',
                            visible: '0',
                        });
                    },
                    extraButtons: (tabFooter) => {
                        addFooterButton(tabFooter, 'button_jump_to_tab', 'Go to Tab', 'DataverseDialogBuilder_Demo.OnClickJumpTab');
                        addFooterButton(tabFooter, 'button_close_tab01', 'Close', 'DataverseDialogBuilder_Demo.OnClickClose');
                    },
                },
                // Tab 2: TEXTBOX
                {
                    description: 'This tab displays TEXTBOX controls that you can add to a SECTION. TEXTBOX has five types: Text, Email, URL, Ticker Symbol, and Phone, plus visible Disabled and Hidden states.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox1', textboxtype: 'Text', label: 'Text', maxlength: 20, required: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox2', textboxtype: 'Email', label: 'Email', maxlength: 200, required: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox3', textboxtype: 'URL', label: 'URL', maxlength: 100, required: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox4', textboxtype: 'Ticker Symbol', label: 'Ticker Symbol', maxlength: 100, required: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox5', textboxtype: 'Phone', label: 'Phone', maxlength: 20, required: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox_disabled', textboxtype: 'Text', label: 'Disabled Text', maxlength: 50, disabled: '1', visible: '1' });
                        appendWithAttrs(s, 'block_textbox', { logicalname: 'pl_textbox_hide', textboxtype: 'Text', label: 'HIDE', maxlength: 10, required: '1', disabled: '1', visible: '0' });
                    },
                },
                // Tab 3: TEXTAREA
                {
                    description: 'This tab displays TEXTAREA controls that you can add to a SECTION. By default, they use 3 rows for height control, but you can adjust this as needed.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_textarea', { logicalname: 'pl_textarea1', label: 'Text Area', maxlength: 2000, rows: 5, required: '1' });
                        appendWithAttrs(s, 'block_textarea', { logicalname: 'pl_textarea_hide', label: 'HIDE', maxlength: 200, rows: 3, required: '1', disabled: '1', visible: '0' });
                    },
                },
                // Tab 4: DATETIME
                {
                    description: 'This tab displays DATETIME controls that you can add to a SECTION. DATETIME has three types: Date Time, Date, and Time that you can configure.',
                    note: 'Note: When you configure Time type, make sure to set the Date value for this control during the OnLoad event.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_datetime', { logicalname: 'pl_datetime1', datetimetype: 'DateAndTime', label: 'Date Time', required: '1' });
                        appendWithAttrs(s, 'block_datetime', { logicalname: 'pl_datetime2', datetimetype: 'Date', label: 'Date', required: '1' });
                        appendWithAttrs(s, 'block_datetime', { logicalname: 'pl_datetime3', datetimetype: 'Time', label: 'Time', required: '1' });
                        appendWithAttrs(s, 'block_datetime', { logicalname: 'pl_datetime_hide', datetimetype: 'Date', label: 'HIDE', required: '1', disabled: '1', visible: '0' });
                    },
                },
                // Tab 5: NUMBER
                {
                    description: 'This tab displays NUMBER controls that you can add to a SECTION. NUMBER has four types: Whole Number, Decimal Number, Floating Point Number, and Currency that you can configure.',
                    note: 'Note: The symbol of the currency type will be displayed as the base currency. You cannot change it.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_number', { logicalname: 'pl_number1', numbertype: 'WholeNumber', label: 'Whole Number', required: '1', minvalue: 1, maxvalue: 100 });
                        appendWithAttrs(s, 'block_number', { logicalname: 'pl_number2', numbertype: 'DecimalNumber', label: 'Decimal Number', required: '1', minvalue: 1000, maxvalue: 100000, precision: 1 });
                        appendWithAttrs(s, 'block_number', { logicalname: 'pl_number3', numbertype: 'FloatingPointNumber', label: 'Floating Point Number', required: '1', minvalue: -100, maxvalue: 100, precision: 2 });
                        appendWithAttrs(s, 'block_number', { logicalname: 'pl_number4', numbertype: 'Currency', label: 'Currency', required: '1', minvalue: 0, maxvalue: 1000, precision: 4 });
                        appendWithAttrs(s, 'block_number', { logicalname: 'pl_number_hide', numbertype: 'Currency', label: 'HIDE', required: '1', minvalue: 0, maxvalue: 1000, precision: 4, disabled: '1', visible: '0' });
                    },
                },
                // Tab 6: LOOKUP
                {
                    description: 'This tab displays LOOKUP controls that you can add to a SECTION (single-entity and multi-entity lookups).',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_lookup', { logicalname: 'pl_lookup1', label: 'Lookup (Account)', entitylogicalname01: 'account', viewid01: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, usemainformdialogforcreate: '1', usemainformdialogforedit: '1', required: '1' });
                        appendWithAttrs(s, 'block_lookup', { logicalname: 'pl_lookup2', label: 'Multi-Entity Lookup (User / Team)', entitylogicalname01: 'systemuser', viewid01: `${viewid_UserLookupView},${viewid_DisabledUsers}`, entitylogicalname02: 'team', viewid02: viewid_TeamsLookupView, required: '1' });
                        appendWithAttrs(s, 'block_lookup', { logicalname: 'pl_lookup_hide', label: 'HIDE', entitylogicalname01: 'account', viewid01: viewid_AccountLookupView, disabled: '1', required: '1', visible: '0' });
                    },
                },
                // Tab 7: REGARDING
                {
                    description: 'This tab displays REGARDING controls that you can add to a SECTION.',
                    note: 'Note: The REGARDING controls are the same as LOOKUP controls, but they select all entities that have the Activity setting set to true.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_regarding', { logicalname: 'pl_regarding1', label: 'Regarding', required: '1' });
                        appendWithAttrs(s, 'block_regarding', { logicalname: 'pl_regarding_hide', label: 'HIDE', disabled: '1', required: '1', visible: '0' });
                    },
                },
                // Tab 8: IFRAME
                {
                    description: 'This tab displays IFRAME controls that you can add to a SECTION. By default, they use 5 rows for height control, but you can adjust this as needed.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_iframe', { logicalname: 'pl_iframe1', label: '', url: 'pl_/html/WebResource.html', rows: 5, border: '1', scrolling: '1' });
                        appendWithAttrs(s, 'block_iframe', { logicalname: 'pl_iframe_hide', label: 'HIDE', visible: '0', rows: 3, url: 'pl_/html/WebResource.html' });
                    },
                },
                // Tab 9: DROPDOWN
                {
                    description: 'This tab displays DROPDOWN controls that you can add to a SECTION. DROPDOWN has three types: Language, Time Zone, and Duration that you can configure.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_dropdown', { logicalname: 'pl_dropdown1', label: 'Language', dropdowntype: 'Language', required: '1' });
                        appendWithAttrs(s, 'block_dropdown', { logicalname: 'pl_dropdown2', label: 'TimeZone', dropdowntype: 'TimeZone', required: '1' });
                        appendWithAttrs(s, 'block_dropdown', { logicalname: 'pl_dropdown3', label: 'Duration', dropdowntype: 'Duration', required: '1' });
                        appendWithAttrs(s, 'block_dropdown', { logicalname: 'pl_dropdown_hide', label: 'HIDE', dropdowntype: 'Language', disabled: '1', required: '1', visible: '0' });
                    },
                },
                // Tab 10: OPTIONSET
                {
                    description: 'This tab displays OPTIONSET controls that you can add to a SECTION. OPTIONSET has two types: OptionSet and MultiSelect OptionSet, configurable as dynamic, local, or global values.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset1', optionsettype: 'OptionSet', label: 'OptionSet Dynamic', dynamic: '1', required: '1' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset2', optionsettype: 'OptionSet', label: 'OptionSet Local', required: '1', dynamic: '0', logicaltype: '1', entitylogicalname01: 'account', optionsetname: 'account_accountcategorycode', default: '1' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset3', optionsettype: 'OptionSet', label: 'OptionSet Global', required: '1', dynamic: '0', logicaltype: '0', optionsetname: 'pl_globaloptionset', default: '100000001' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset4', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Dynamic', dynamic: '1', required: '1' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset5', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Local', required: '1', dynamic: '0', logicaltype: '1', entitylogicalname01: 'account', optionsetname: 'account_accountcategorycode' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset6', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Global', required: '1', dynamic: '0', logicaltype: '0', optionsetname: 'pl_globaloptionset' });
                        appendWithAttrs(s, 'block_optionset', { logicalname: 'pl_optionset_hide', optionsettype: 'OptionSet', label: 'HIDE', required: '1', dynamic: '1', disabled: '1', visible: '0' });
                    },
                },
                // Tab 11: TWOOPTIONS
                {
                    description: 'This tab displays TWOOPTIONS controls that you can add to a SECTION. TWOOPTIONS has three types: Dropdown, Checkbox, and Toggle that you can configure.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_twooptions', { logicalname: 'pl_twooptions1', label: 'TwoOptions Dropdown', twooptionstype: 'Dropdown', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: '0' });
                        appendWithAttrs(s, 'block_twooptions', { logicalname: 'pl_twooptions2', label: 'TwoOptions Checkbox', twooptionstype: 'Checkbox', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: '1' });
                        appendWithAttrs(s, 'block_twooptions', { logicalname: 'pl_twooptions3', label: 'TwoOptions Toggle', twooptionstype: 'Toggle', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: '1' });
                        appendWithAttrs(s, 'block_twooptions', { logicalname: 'pl_twooptions_hide', label: 'HIDE', twooptionstype: 'Checkbox', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', disabled: '1', required: '1', visible: '0', default: '0' });
                    },
                },
                // Tab 12: SUBGRID
                {
                    description: 'This tab displays SUBGRID controls that you can add to a SECTION. You can configure properties to determine what you want to display.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_subgrid', { logicalname: 'pl_subgrid1', label: 'Accounts', entitylogicalname: 'account', viewids: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, visible: '1', contextual: '1', quickfind: '1', viewpicker: '1' });
                        appendWithAttrs(s, 'block_subgrid', { logicalname: 'pl_subgrid_hide', label: 'HIDE', entitylogicalname: 'account', viewids: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, visible: '0' });
                    },
                },
                // Tab 13: CHART
                {
                    description: 'This tab displays CHART controls that you can add to a SECTION. You can configure properties to determine what you want to display.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_chart', { logicalname: 'pl_chart1', label: 'Chart', entitylogicalname: 'account', viewids: `${viewid_AllAccounts},${viewid_ActiveAccounts}`, visible: '1', visualizationid: `${visualizationid_NewAccountsByMonth}`, chartpicker: '1', viewpicker: '1' });
                        appendWithAttrs(s, 'block_chart', { logicalname: 'pl_chart_hide', label: 'HIDE', entitylogicalname: 'account', viewids: `${viewid_AllAccounts},${viewid_ActiveAccounts}`, visible: '0', visualizationid: `${visualizationid_NewAccountsByMonth}` });
                    },
                },
                // Tab 14: RICH TEXT BOX
                {
                    description: 'This tab displays RICH TEXT BOX controls that you can add to a SECTION. You can configure the RTEGlobalConfiguration.json file to show/hide toolbars.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_rich_text_box', { logicalname: 'pl_rtb1', visible: '1', lib: 'pl_/json/RTEGlobalConfiguration.json', rows: 5 });
                        appendWithAttrs(s, 'block_rich_text_box', { logicalname: 'pl_rtb2', visible: '1', rows: 3 });
                        appendWithAttrs(s, 'block_rich_text_box', { logicalname: 'pl_rtb_hide', visible: '0', rows: 3 });
                    },
                },
                // Tab 15: ENTITY OPTION SET
                {
                    description: 'This tab displays ENTITY OPTIONSET controls that you can add to a SECTION.',
                    note: 'Note: This control will populate all entities of the current environment to the OPTIONSET control.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_entity_optionset', { logicalname: 'pl_entity_optionset1', label: 'Entity OptionSet', required: '1', para_entitylogicalname: 'pl_para_entitylogicalname' });
                        appendWithAttrs(s, 'block_entity_optionset', { logicalname: 'pl_entity_optionset_hide', label: 'HIDE', disabled: '1', required: '1', visible: '0', para_entitylogicalname: 'pl_para_entitylogicalname' });
                    },
                },
                // Tab 16: ADVANCED FIND
                {
                    description: 'This tab displays ADVANCED FIND controls that you can add to a SECTION.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_advfind', { logicalname: 'pl_advfind1', visible: '1', para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname', para_validationerrormessage: 'pl_para_validationerrormessage', para_isvalid: 'pl_para_isvalid' });
                        appendWithAttrs(s, 'block_advfind', { logicalname: 'pl_advfind_hide', visible: '0', para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname', para_validationerrormessage: 'pl_para_validationerrormessage', para_isvalid: 'pl_para_isvalid' });
                    },
                },
                // Tab 17: ADVANCED FIND RESULT
                {
                    description: 'This tab displays ADVANCED FIND RESULT controls that you can add to a SECTION.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_advfind_result', { logicalname: 'pl_advfind_result1', visible: '1', rows: 10, para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname', para_layout_xml: 'pl_para_layout_xml', para_selected_records: 'pl_para_selected_records' });
                        appendWithAttrs(s, 'block_advfind_result', { logicalname: 'pl_advfind_result_hide', visible: '0', rows: 5, para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname', para_layout_xml: 'pl_para_layout_xml', para_selected_records: 'pl_para_selected_records' });
                    },
                },
                // Tab 18: UPLOAD
                {
                    description: 'This tab displays UPLOAD controls that you can add to a SECTION.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_upload', { logicalname: 'pl_upload1', label: 'Upload File', visible: '1', para_attachment_file_name: 'pl_para_attachment_file_name', para_uploaded_file_size: 'pl_para_uploaded_file_size' });
                        appendWithAttrs(s, 'block_upload', { logicalname: 'pl_upload_hide', label: 'HIDE', visible: '0', para_attachment_file_name: 'pl_para_attachment_file_name', para_uploaded_file_size: 'pl_para_uploaded_file_size' });
                    },
                },
                // Tab 19: ADVANCED FIND AND RESULT
                {
                    description: 'This tab displays ADVANCED FIND AND RESULT controls that you can add to a SECTION.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_advfind_and_result', { logicalname: 'pl_advfind_and_result1', label: 'ADVANCED FIND AND RESULT', visible: '1', rows: 5, para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname' });
                        appendWithAttrs(s, 'block_advfind_and_result', { logicalname: 'pl_advfind_and_result_hide', label: 'HIDE', visible: '0', rows: 5, para_fetchxml: 'pl_para_fetchxml', para_entitylogicalname: 'pl_para_entitylogicalname' });
                    },
                },
                // Tab 20: MULTISELECT LOOKUP
                {
                    description: 'This tab displays MULTISELECT LOOKUP controls that you can add to a SECTION.',
                    populate: (s) => {
                        appendWithAttrs(s, 'block_multiselect_lookup', { logicalname: 'pl_multiselect_lookup1', label: 'MULTISELECT LOOKUP', visible: '1', para_targetentities: 'pl_para_targetentities', para_selectedentities: 'pl_para_selectedentities', para_disablemru: 'pl_para_disablemru', para_isdisabled: 'pl_para_isdisabled' });
                        appendWithAttrs(s, 'block_multiselect_lookup', { logicalname: 'pl_multiselect_lookup_hide', label: 'HIDE', visible: '0', para_targetentities: 'pl_para_targetentities', para_selectedentities: 'pl_para_selectedentities', para_disablemru: 'pl_para_disablemru', para_isdisabled: 'pl_para_isdisabled' });
                    },
                    extraButtons: (tabFooter) => {
                        addFooterButton(tabFooter, 'button_back_to_tab01', 'Back to [1] LABEL', 'DataverseDialogBuilder_Demo.OnClickMoveTab', `'${DEMO_TABS[0].id}'`);
                        addFooterButton(tabFooter, 'button_close_tab20', 'Close', 'DataverseDialogBuilder_Demo.OnClickClose');
                    },
                },
            ];

            tabConfigs.forEach((cfg, idx) => buildTab(idx, cfg));
        }

        return {
            async run(edInstance) {
                setTimeout(() => { edInstance.stopCommand('command_demo'); }, 1);
                const result = await Crm.ShowConfirm("Please confirm whether you want to clear the editor and create all the controls that can be generated using the Dataverse Dialog Builder.\n\nOnce you've added the controls to the editor, click the 'Save & Publish' button and then the 'Preview' button to review all the controls created by the Dataverse Dialog Builder.");
                if (result?.confirmed || result?.offline) {
                    edInstance.runCommand('core:canvas-clear');
                    await createDemoDialog();
                }
            },
            stop(edInstance) {
                edInstance.Panels.getButton('options_left', 'button_demo')?.set('active', false);
            },
        };
    };

    editor.Commands.add('command_demo', commandDemo(editor));
}
