import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createMockEditor } from './testHarness';
import loadCommandsButtons from '../src/commands_button';
import loadCommands from '../src/commands';
import loadPanels from '../src/panels';
import { loadForm } from '../src/commands/open';
import * as Crm from '../src/crm';
import Helper from '../src/helper';
import { parseXmlToObject } from '../src/xmlParser';
import {
    getControlPcfSpec,
    parsePcfConfig,
    serializePcfConfig,
    buildPcfControlDescriptionXml,
    parseControlDescriptionToPcfConfig,
    openPcfConfiguratorModal,
} from '../src/pcf';

describe('PCF Manifest-Driven Engine, Modal & Round-Trip', () => {
    const originalXrm = window.Xrm;

    beforeEach(() => {
        delete window.Xrm;
    });

    afterEach(() => {
        vi.restoreAllMocks();
        if (originalXrm === undefined) delete window.Xrm;
        else window.Xrm = originalXrm;
    });

    it('Crm.GetCustomControls & GetCustomControlManifest work both online and offline', async () => {
        // Offline filtering
        const all = await Crm.GetCustomControls();
        expect(all.length).toBeGreaterThanOrEqual(4);
        const datasetOnly = await Crm.GetCustomControls('', 'dataset');
        expect(datasetOnly.map((c) => c.name)).toContain('Contoso.KanbanBoard');
        const wholeOnly = await Crm.GetCustomControls('Whole.None', 'standard');
        expect(wholeOnly.map((c) => c.name)).toEqual(['Contoso.StarRating']);

        const offlineManifest = await Crm.GetCustomControlManifest('Contoso.StarRating');
        expect(offlineManifest.properties).toHaveLength(3);
        expect(await Crm.GetCustomControlManifest('NonExistent')).toBeNull();

        // Online paths
        window.Xrm = {
            WebApi: {
                online: {
                    execute: vi.fn()
                        .mockResolvedValueOnce({ ok: true, json: async () => ({ output: JSON.stringify({ controls: [{ name: 'Online.Ctrl' }] }) }) })
                        .mockResolvedValueOnce({ ok: true, json: async () => ({ output: JSON.stringify({}) }) })
                        .mockResolvedValueOnce({ ok: true, json: async () => ({ output: JSON.stringify({ manifest: { name: 'Online.Ctrl', properties: [] } }) }) })
                        .mockResolvedValueOnce({ ok: true, json: async () => ({ output: JSON.stringify({}) }) }),
                },
            },
        };
        expect(await Crm.GetCustomControls('SingleLine.Text', 'standard')).toEqual([{ name: 'Online.Ctrl' }]);
        expect(await Crm.GetCustomControls()).toEqual([]);
        expect(await Crm.GetCustomControlManifest('Online.Ctrl')).toEqual({ name: 'Online.Ctrl', properties: [] });
        expect(await Crm.GetCustomControlManifest('Missing')).toBeNull();
    });

    it('getControlPcfSpec maps all 10 PCF-capable controls and subtypes accurately', () => {
        const make = (type, attrs = {}) => ({ get: () => type, getAttributes: () => attrs });
        expect(getControlPcfSpec(null)).toBeNull();
        expect(getControlPcfSpec(make('LabelComponent'))).toBeNull();
        expect(getControlPcfSpec(make('ControlTextBoxComponent', { textboxtype: 'Email' }))).toEqual({ controlType: 'standard', dataType: 'SingleLine.Email', allowAny: false });
        expect(getControlPcfSpec(make('ControlTextBoxComponent', {}))).toEqual({ controlType: 'standard', dataType: 'SingleLine.Text', allowAny: false });
        expect(getControlPcfSpec(make('ControlTextAreaComponent'))).toEqual({ controlType: 'standard', dataType: 'SingleLine.TextArea', allowAny: false });
        expect(getControlPcfSpec(make('ControlNumberComponent', { numbertype: 'Currency' }))).toEqual({ controlType: 'standard', dataType: 'Currency', allowAny: false });
        expect(getControlPcfSpec(make('ControlNumberComponent', {}))).toEqual({ controlType: 'standard', dataType: 'Whole.None', allowAny: false });
        expect(getControlPcfSpec(make('ControlDateTimeComponent', { datetimetype: 'Date' }))).toEqual({ controlType: 'standard', dataType: 'DateAndTime.DateOnly', allowAny: false });
        expect(getControlPcfSpec(make('ControlDateTimeComponent', { datetimetype: 'DateAndTime' }))).toEqual({ controlType: 'standard', dataType: 'DateAndTime.DateAndTime', allowAny: false });
        expect(getControlPcfSpec(make('ControlOptionSetComponent', { optionsettype: 'MultiSelect OptionSet' }))).toEqual({ controlType: 'standard', dataType: 'MultiSelectOptionSet', allowAny: false });
        expect(getControlPcfSpec(make('ControlOptionSetComponent', { optionsettype: 'OptionSet' }))).toEqual({ controlType: 'standard', dataType: 'OptionSet', allowAny: false });
        expect(getControlPcfSpec(make('ControlTwoOptionsComponent'))).toEqual({ controlType: 'standard', dataType: 'TwoOptions', allowAny: false });
        expect(getControlPcfSpec(make('ControlLookupComponent'))).toEqual({ controlType: 'standard', dataType: 'Lookup.Simple', allowAny: false });
        expect(getControlPcfSpec(make('ControlDropDownComponent', { dropdowntype: 'TimeZone' }))).toEqual({ controlType: 'standard', dataType: 'Whole.TimeZone', allowAny: false });
        expect(getControlPcfSpec(make('ControlDropDownComponent', {}))).toEqual({ controlType: 'standard', dataType: 'Whole.None', allowAny: false });
        expect(getControlPcfSpec(make('ControlSubgridComponent'))).toEqual({ controlType: 'dataset', dataType: '', allowAny: false });
        expect(getControlPcfSpec(make('ControlCustomPcfComponent'))).toEqual({ controlType: '', dataType: '', allowAny: true });
    });

    it('parsePcfConfig, serializePcfConfig, buildPcfControlDescriptionXml, and parseControlDescriptionToPcfConfig round-trip cleanly', () => {
        expect(parsePcfConfig('')).toBeNull();
        expect(parsePcfConfig('{bad json')).toBeNull();
        expect(parsePcfConfig({ name: '' })).toBeNull();
        expect(serializePcfConfig(null)).toBe('');
        expect(buildPcfControlDescriptionXml('U1', '')).toBe('');
        expect(parseControlDescriptionToPcfConfig(null)).toBeNull();
        expect(parseControlDescriptionToPcfConfig({})).toBeNull();
        expect(parseControlDescriptionToPcfConfig({ customcontrol: { $: {} } })).toBeNull();

        const cfg = {
            name: 'Contoso.StarRating',
            formFactors: ['0', '1', '2'],
            properties: [
                { name: 'ratingValue', type: 'Whole.None', mode: 'bound', value: '' },
                { name: 'maxStars', type: 'Whole.None', mode: 'static', value: '5' },
                { name: 'customParam', type: 'SingleLine.Text', mode: 'parameter', value: 'pl_p1' },
            ],
        };
        const serialized = serializePcfConfig(cfg);
        expect(parsePcfConfig(serialized).name).toBe('Contoso.StarRating');
        expect(parsePcfConfig({ name: 'X' }).formFactors).toEqual(['0', '1', '2']);
        expect(serializePcfConfig({ name: 'X' })).toContain('"0"');

        const xml = buildPcfControlDescriptionXml('11111111-1111-1111-1111-111111111111', cfg, 'pl_rating');
        expect(xml).toContain(`forControl='{11111111-1111-1111-1111-111111111111}'`);
        expect(xml).toContain(`<ratingValue type='Whole.None'>pl_rating</ratingValue>`);
        expect(xml).toContain(`<maxStars static='true' type='Whole.None'>5</maxStars>`);
        expect(xml).toContain(`<customParam type='SingleLine.Text'>pl_p1</customParam>`);

        const parsedObj = parseXmlToObject(xml);
        const restored = parseControlDescriptionToPcfConfig(parsedObj.controldescription, 'pl_rating');
        expect(restored.name).toBe('Contoso.StarRating');
        expect(restored.formFactors).toEqual(['0', '1', '2']);
        expect(restored.properties).toEqual([
            { name: 'ratingValue', type: 'Whole.None', mode: 'bound', value: 'pl_rating' },
            { name: 'maxStars', type: 'Whole.None', mode: 'static', value: '5' },
            { name: 'customParam', type: 'SingleLine.Text', mode: 'parameter', value: 'pl_p1' },
        ]);
    });

    it('openPcfConfiguratorModal supports search, manifest properties (bound/static/enum/parameter), validation, save, remove, and cancel', async () => {
        const editor = createMockEditor({ runInit: true });
        loadCommandsButtons(editor);

        // Add a dialog parameter so Parameter dropdown is populated
        const meta = editor.addComponents(`<fieldset class="DDBMetadata"><legend>Metadata</legend><div class="DDBParameter" logicalname="pl_p_max" parametertype="Integer"></div></fieldset>`)[0];
        expect(meta).toBeTruthy();

        // Command with no selection returns cleanly
        await editor.runCommand('trait_button_configure_pcf');

        // Unsupported component returns undefined
        const lbl = editor.addComponents(editor.Blocks.get('block_label').attributes.content)[0];
        expect(await openPcfConfiguratorModal(editor, lbl)).toBeUndefined();

        // Standard Number control -> only Contoso.StarRating matches Whole.None
        const numComp = editor.addComponents(editor.Blocks.get('block_number').attributes.content)[0];
        numComp.setAttributes({ ...numComp.getAttributes(), logicalname: 'pl_rating', label: 'Rating', numbertype: 'WholeNumber', minvalue: 0, maxvalue: 5, precision: 0, visible: '1' });
        editor.select(numComp);

        // Run via command button
        await editor.runCommand('trait_button_configure_pcf');
        expect(editor.Modal.title).toBe('PCF Control Configurator');

        // Open directly to inspect & interact with DOM
        const modalUi = await openPcfConfiguratorModal(editor, numComp);

        // Try saving before selecting PCF -> shows validation error
        modalUi.saveBtn.click();
        expect(modalUi.errorEl.style.display).toBe('block');

        // Filter search input
        const search = modalUi.container.querySelector('input[type="text"]');
        search.value = 'star';
        search.dispatchEvent(new Event('input'));

        // Select Contoso.StarRating
        modalUi.selectEl.value = 'Contoso.StarRating';
        modalUi.selectEl.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 0));

        // Switch maxStars mode to Parameter and back to Static, pick enum value
        const propSelects = modalUi.container.querySelectorAll('.ddb-pcf-props select');
        expect(propSelects.length).toBeGreaterThanOrEqual(2);
        propSelects[0].value = 'parameter';
        propSelects[0].dispatchEvent(new Event('change'));
        const paramSel = modalUi.container.querySelector('.ddb-pcf-props div select');
        paramSel.value = 'pl_p_max';
        paramSel.dispatchEvent(new Event('change'));

        // Toggle formFactor checkbox
        const ffCb = modalUi.container.querySelector('input[type="checkbox"]');
        ffCb.checked = false;
        ffCb.dispatchEvent(new Event('change'));
        expect(modalUi.previewEl.value).toContain('Contoso.StarRating');

        // Save PCF
        modalUi.saveBtn.click();
        expect(numComp.getAttributes().pcf_name).toBe('Contoso.StarRating');
        expect(numComp.getAttributes().pcf_config).toContain('Contoso.StarRating');

        // Re-open with existing PCF (tests pre-population + unknown/empty manifest + cancel + remove)
        const modalUi2 = await openPcfConfiguratorModal(editor, numComp);
        modalUi2.cancelBtn.click();
        modalUi2.removeBtn.click();
        expect(numComp.getAttributes().pcf_name).toBe('');
        expect(numComp.getAttributes().pcf_config).toBe('');

        // Test required property validation on Contoso.MaskedInput (TextBox)
        const tb = editor.addComponents(editor.Blocks.get('block_textbox').attributes.content)[0];
        tb.setAttributes({ ...tb.getAttributes(), logicalname: 'pl_mask', textboxtype: 'Text' });
        const tbUi = await openPcfConfiguratorModal(editor, tb);
        tbUi.selectEl.value = 'Contoso.MaskedInput';
        tbUi.selectEl.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 0));
        tbUi.saveBtn.click();
        expect(tbUi.errorEl.textContent).toContain('Required property');

        // Test Custom PCF with existing non-listed PCF name + empty manifest properties
        const customComp = editor.addComponents(editor.Blocks.get('block_custom_pcf').attributes.content)[0];
        customComp.setAttributes({
            ...customComp.getAttributes(),
            logicalname: 'pl_custom',
            pcf_name: 'Custom.Unlisted',
            pcf_config: serializePcfConfig({ name: 'Custom.Unlisted', formFactors: ['0'], properties: [] }),
        });
        const customUi = await openPcfConfiguratorModal(editor, customComp);
        expect(customUi.container.textContent).toContain('No configurable properties');
        customUi.removeBtn.click();
    });

    it('full FormXML round-trip for Field PCF (Number + StarRating) and Standalone Custom PCF (ModernReportViewer)', async () => {
        const editor = createMockEditor({ runInit: true });
        loadPanels(editor);
        loadCommands(editor);

        editor.addComponents(`
            <fieldset class="DDBMetadata" logicalname="pl_pcf_dlg" languagecode="1033" description="PCF Dialog"><legend>Metadata</legend></fieldset>
            <fieldset class="DDBTabs"><legend>Tabs</legend>
                <fieldset class="DDBTab" logicalname="tab1" visible="1"><legend>Tab</legend>
                    <fieldset class="DDBSections"><legend>Sections</legend>
                        <fieldset class="DDBSection" logicalname="sec1" label="Main" visible="1" labelwidth="115" alignment="Left" position="Left"><legend>Sec</legend></fieldset>
                    </fieldset>
                </fieldset>
            </fieldset>
        `);

        const sec = editor.getWrapper().find('.DDBSection')[0];

        // 1. Field PCF on Number control
        const num = sec.append(editor.Blocks.get('block_number').attributes.content)[0];
        num.setAttributes({
            ...num.getAttributes(),
            logicalname: 'pl_rating',
            label: 'Rating',
            numbertype: 'WholeNumber',
            minvalue: 0,
            maxvalue: 5,
            precision: 0,
            visible: '1',
            pcf_name: 'Contoso.StarRating',
            pcf_config: serializePcfConfig({
                name: 'Contoso.StarRating',
                formFactors: ['0', '1', '2'],
                properties: [
                    { name: 'ratingValue', type: 'Whole.None', mode: 'bound', value: 'pl_rating' },
                    { name: 'maxStars', type: 'Whole.None', mode: 'static', value: '5' },
                ],
            }),
        });
        num.view.render();

        // 2. Standalone Custom PCF control
        const custom = sec.append(editor.Blocks.get('block_custom_pcf').attributes.content)[0];
        custom.view.render(); // error state before pcf_name
        custom.setAttributes({
            ...custom.getAttributes(),
            logicalname: 'pl_report',
            label: 'Report Viewer',
            rows: 5,
            visible: '1',
            pcf_name: 'PowerAppsModernization.ModernReports.ModernReportViewer',
            pcf_config: serializePcfConfig({
                name: 'PowerAppsModernization.ModernReports.ModernReportViewer',
                formFactors: ['0', '1', '2'],
                properties: [
                    { name: 'reportUrl', type: 'SingleLine.Text', mode: 'parameter', value: 'param_reporturl' },
                ],
            }),
        });
        custom.changedCustomPcf();

        const formxml = Helper.GetFormXml(editor);
        expect(formxml).toContain('Contoso.StarRating');
        expect(formxml).toContain('PowerAppsModernization.ModernReports.ModernReportViewer');

        // Round-trip through open.js loadForm into a fresh editor
        const editor2 = createMockEditor({ runInit: true });
        loadPanels(editor2);
        loadCommands(editor2);
        await loadForm(editor2, {
            formxml,
            languagecode: 1033,
            logicalname: 'pl_pcf_dlg',
            description: 'PCF Dialog',
            fulldescription: '',
        });

        const loadedNum = editor2.getWrapper().find('.DDBControlNumber')[0];
        expect(loadedNum.getAttributes().pcf_name).toBe('Contoso.StarRating');
        expect(parsePcfConfig(loadedNum.getAttributes().pcf_config).properties).toHaveLength(2);

        const loadedCustom = editor2.getWrapper().find('.DDBControlCustomPcf')[0];
        expect(loadedCustom.getAttributes().pcf_name).toBe('PowerAppsModernization.ModernReports.ModernReportViewer');
        expect(parsePcfConfig(loadedCustom.getAttributes().pcf_config).properties[0].value).toBe('param_reporturl');
        expect(parsePcfConfig(loadedCustom.getAttributes().pcf_config).properties[0].name).toBe('reportUrl');
    });

    it('preserves camelCase/PascalCase PCF property casing across parse -> modal edit -> serialize and handles legacy lowercase configs', async () => {
        const editor = createMockEditor({ runInit: true });
        loadPanels(editor);
        loadCommands(editor);

        const originalXml = `
            <form>
                <formparameters>
                    <querystringparameter name='pl_p_max' type='Integer' />
                </formparameters>
                <tabs>
                    <tab id='{11111111-1111-1111-1111-111111111111}' name='tab1' visible='true'>
                        <labels><label description='Tab' languagecode='1033' /></labels>
                        <columns><column width='100%'><sections>
                            <section id='{22222222-2222-2222-2222-222222222222}' name='sec1' visible='true'>
                                <labels><label description='Main' languagecode='1033' /></labels>
                                <rows><row>
                                    <cell id='{33333333-3333-3333-3333-333333333333}' visible='true'>
                                        <labels><label description='Rating' languagecode='1033' /></labels>
                                        <control id='pl_rating' uniqueid='{44444444-4444-4444-4444-444444444444}' classid='{C6D124CA-7EDA-4A60-AEA9-7FB8D318B68F}' isunbound='true'>
                                            <parameters><MinValue>0</MinValue><MaxValue>5</MaxValue></parameters>
                                        </control>
                                    </cell>
                                </row></rows>
                            </section>
                        </sections></column></columns>
                    </tab>
                </tabs>
                <controlDescriptions>
                    <controlDescription forControl='{44444444-4444-4444-4444-444444444444}'>
                        <customControl name='Contoso.StarRating' formFactor='0'>
                            <parameters>
                                <ratingValue type='Whole.None'>pl_rating</ratingValue>
                                <maxStars static='true' type='Whole.None'>7</maxStars>
                                <starColor static='true' type='Enum'>blue</starColor>
                            </parameters>
                        </customControl>
                        <customControl name='Contoso.StarRating' formFactor='3'>
                            <parameters>
                                <ratingValue type='Whole.None'>pl_rating</ratingValue>
                                <maxStars static='true' type='Whole.None'>3</maxStars>
                                <starColor static='true' type='Enum'>gold</starColor>
                            </parameters>
                        </customControl>
                    </controlDescription>
                </controlDescriptions>
            </form>`;

        await loadForm(editor, {
            formxml: originalXml,
            languagecode: 1033,
            logicalname: 'pl_case_test',
            description: 'Case Test',
            fulldescription: '',
        });

        const numComp = editor.getWrapper().find('.DDBControlNumber')[0];
        const parsedCfg = parsePcfConfig(numComp.getAttributes().pcf_config);
        expect(parsedCfg.properties.map((p) => p.name)).toEqual(['ratingValue', 'maxStars', 'starColor']);
        expect(parsedCfg.formFactors).toEqual(['0', '3']);
        expect(parsedCfg.formFactorConfigs['3'].properties.find((p) => p.name === 'maxStars').value).toBe('3');

        // Serialize without opening modal -> casing & per-formFactor params remain intact
        const xmlNoEdit = Helper.GetFormXml(editor);
        expect(xmlNoEdit).toContain('<ratingValue type="Whole.None">pl_rating</ratingValue>');
        expect(xmlNoEdit).toContain('<maxStars static="true" type="Whole.None">7</maxStars>');
        expect(xmlNoEdit).toContain('<maxStars static="true" type="Whole.None">3</maxStars>');

        // Re-open PCF modal -> camelCase values MUST be pre-populated and formFactor '3' + override preserved on Save
        const modalUi = await openPcfConfiguratorModal(editor, numComp);
        const maxStarsInput = modalUi.container.querySelector('.ddb-pcf-props input[type="text"]:not([readonly])');
        expect(maxStarsInput.value).toBe('7');

        maxStarsInput.value = '10';
        maxStarsInput.dispatchEvent(new Event('input'));
        modalUi.saveBtn.click();

        const xmlAfterEdit = Helper.GetFormXml(editor);
        expect(xmlAfterEdit).toContain('<maxStars static="true" type="Whole.None">10</maxStars>');
        expect(xmlAfterEdit).toContain('formFactor="3"');
        expect(xmlAfterEdit).toContain('<maxStars static="true" type="Whole.None">3</maxStars>');

        // Legacy lowercase pcf_config still pre-populates modal via case-insensitive fallback
        numComp.setAttributes({
            ...numComp.getAttributes(),
            pcf_config: serializePcfConfig({
                name: 'Contoso.StarRating',
                formFactors: ['0'],
                properties: [
                    { name: 'ratingvalue', type: 'Whole.None', mode: 'bound', value: 'pl_rating' },
                    { name: 'maxstars', type: 'Whole.None', mode: 'static', value: '9' },
                    { name: 'starcolor', type: 'Enum', mode: 'static', value: 'red' },
                ],
            }),
        });
        const legacyUi = await openPcfConfiguratorModal(editor, numComp);
        const legacyMax = legacyUi.container.querySelector('.ddb-pcf-props input[type="text"]:not([readonly])');
        expect(legacyMax.value).toBe('9');
        legacyUi.cancelBtn.click();
    });

    it('preserves per-formFactor parameters, per-formFactor control names, and supports plain-object fallback without _domNode', () => {
        const xml = `
            <controlDescription forControl='{AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE}'>
                <customControl name='MscrmControls.StatusLabel.StatusLabelControl' formFactor='0'>
                    <parameters>
                        <LabelText static='true' type='SingleLine.Text'>Web Label</LabelText>
                        <DisplayMode static='true' type='Enum'>Full</DisplayMode>
                    </parameters>
                </customControl>
                <customControl name='MscrmControls.StatusLabel.StatusLabelControl' formFactor='1'>
                    <parameters>
                        <LabelText static='true' type='SingleLine.Text'>Phone Label</LabelText>
                        <DisplayMode static='true' type='Enum'>Compact</DisplayMode>
                    </parameters>
                </customControl>
                <customControl name='MscrmControls.Alternate.AltControl' formFactor='3'>
                    <parameters>
                        <CustomFlag static='true' type='TwoOptions'>true</CustomFlag>
                    </parameters>
                </customControl>
            </controlDescription>`;

        const parsed = parseXmlToObject(xml);
        const cfg = parseControlDescriptionToPcfConfig(parsed.controldescription, 'pl_status');

        expect(cfg.formFactors).toEqual(['0', '1', '3']);
        expect(cfg.properties).toEqual([
            { name: 'LabelText', type: 'SingleLine.Text', mode: 'static', value: 'Web Label' },
            { name: 'DisplayMode', type: 'Enum', mode: 'static', value: 'Full' },
        ]);
        expect(cfg.formFactorConfigs['1'].properties).toEqual([
            { name: 'LabelText', type: 'SingleLine.Text', mode: 'static', value: 'Phone Label' },
            { name: 'DisplayMode', type: 'Enum', mode: 'static', value: 'Compact' },
        ]);
        expect(cfg.formFactorConfigs['3']).toEqual({
            name: 'MscrmControls.Alternate.AltControl',
            properties: [
                { name: 'CustomFlag', type: 'TwoOptions', mode: 'static', value: 'true' },
            ],
        });

        const rebuilt = buildPcfControlDescriptionXml('AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE', serializePcfConfig(cfg), 'pl_status');
        expect(rebuilt).toContain("formFactor='0'><parameters><LabelText static='true' type='SingleLine.Text'>Web Label</LabelText>");
        expect(rebuilt).toContain("formFactor='1'><parameters><LabelText static='true' type='SingleLine.Text'>Phone Label</LabelText>");
        expect(rebuilt).toContain("name='MscrmControls.Alternate.AltControl' formFactor='3'><parameters><CustomFlag static='true' type='TwoOptions'>true</CustomFlag>");

        // Plain JS object fallback (no _domNode) + normalizeFormFactorConfigs invalid entry handling
        const synthetic = parseControlDescriptionToPcfConfig({
            customcontrol: {
                $: { name: 'Synthetic.Ctrl', formFactor: '0' },
                parameters: {
                    $: {},
                    _: '',
                    rawText: 'pl_field',
                    typedProp: [{ $: { static: 'true', type: 'Whole.None' }, _: '42' }],
                },
            },
        }, 'pl_field');
        expect(synthetic.properties).toEqual([
            { name: 'rawText', type: 'SingleLine.Text', mode: 'bound', value: 'pl_field' },
            { name: 'typedProp', type: 'Whole.None', mode: 'static', value: '42' },
        ]);
        expect(parsePcfConfig({ name: 'X', formFactorConfigs: { '0': null, '1': {} } }).formFactorConfigs).toBeUndefined();
    });
});
