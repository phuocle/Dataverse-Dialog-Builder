import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as Crm from '../src/crm';
import * as GUID from '../src/guid';
import * as Const from '../src/const';
import Helper from '../src/helper';
import { parseXmlToObject, serializeXmlNode } from '../src/xmlParser';
import loadTraits from '../src/traits';
import loadBlocks, { BLOCK_DEFINITIONS } from '../src/blocks';
import loadPanels from '../src/panels';
import loadCommandsButtons from '../src/commands_button';
import pluginEntry, { regenerateClonedIds } from '../src/index';

describe('Core src/ modules full coverage', () => {
    const originalXrm = window.Xrm;

    beforeEach(() => {
        delete window.Xrm;
    });

    afterEach(() => {
        vi.restoreAllMocks();
        if (originalXrm === undefined) {
            delete window.Xrm;
        } else {
            window.Xrm = originalXrm;
        }
    });

    describe('src/crm.js - all online & offline paths', () => {
        const mockOnline = (responseObj) => {
            const execute = vi.fn().mockImplementation(async (req) => {
                // Exercise getMetadata() on the request object
                const meta = req.getMetadata();
                expect(meta.operationName).toBe('pl_DataverseDialogBuilder');
                return {
                    ok: true,
                    json: async () => ({ output: JSON.stringify(responseObj) }),
                };
            });
            window.Xrm = {
                WebApi: { online: { execute } },
                Utility: {
                    showProgressIndicator: vi.fn(),
                    closeProgressIndicator: vi.fn(),
                    lookupObjects: vi.fn(),
                },
                Navigation: {
                    openAlertDialog: vi.fn().mockResolvedValue({}),
                    openConfirmDialog: vi.fn().mockResolvedValue({ confirmed: true }),
                },
            };
            return execute;
        };

        it('getXrm falls back to parent.Xrm when window.Xrm is undefined', () => {
            const fakeParent = { Xrm: { mock: true } };
            const origParent = window.parent;
            Object.defineProperty(window, 'parent', { value: fakeParent, configurable: true });
            try {
                expect(Crm.getXrm()).toBe(fakeParent.Xrm);
            } finally {
                Object.defineProperty(window, 'parent', { value: origParent, configurable: true });
            }
        });

        it('all CustomAction wrappers work online and fall back offline', async () => {
            // Online paths
            mockOnline({ view_id: '{V1}' });
            expect(await Crm.GetViewId('account', 'v')).toBe('{V1}');
            mockOnline({});
            expect(await Crm.GetViewId('account', 'v')).toBe(GUID.EMPTY);

            mockOnline({ visualization_id: '{C1}' });
            expect(await Crm.GetVisualizationId('account', 'c')).toBe('{C1}');
            mockOnline({});
            expect(await Crm.GetVisualizationId('account', 'c')).toBe(GUID.EMPTY);

            mockOnline({ view_name: 'My View' });
            expect(await Crm.GetViewName('account', '{V1}')).toBe('My View');
            mockOnline({});
            expect(await Crm.GetViewName('account', '{V1}')).toBe('Account Lookup View');

            mockOnline({ optionsets: ['os1', 'os2'] });
            expect(await Crm.GetGlobalOptionSet()).toEqual([
                { id: 'os1', name: 'os1' },
                { id: 'os2', name: 'os2' },
            ]);

            mockOnline({ is_global: true });
            expect(await Crm.IsGlobalOptionSet('os1')).toBe(true);

            mockOnline({ entity_logical_name: 'account', option_set_name: 'industrycode' });
            expect(await Crm.ParseLocalOptionSet('account_industrycode')).toEqual({
                entity_logical_name: 'account',
                option_set_name: 'industrycode',
            });

            mockOnline({ values: [{ Value: '1', Name: 'A' }] });
            expect(await Crm.GetGlobalOptionSetValue('os1')).toEqual([{ id: '1', name: 'A' }]);

            mockOnline({ optionsets: ['statuscode'] });
            expect(await Crm.GetLocalOptionSet('account')).toEqual([{ id: 'account_statuscode', name: 'statuscode' }]);

            mockOnline({ values: [{ Value: '2', Name: 'B' }] });
            expect(await Crm.GetLocalOptionSetValue('account', 'account_statuscode')).toEqual([{ id: '2', name: 'B' }]);

            mockOnline({ optionsets: ['donotemail'] });
            expect(await Crm.GetLocalTwoOptionSet('contact')).toEqual([{ id: 'contact_donotemail', name: 'donotemail' }]);

            mockOnline({ values: [{ Value: '0', Name: 'No' }, { Value: '1', Name: 'Yes' }] });
            expect(await Crm.GetLocalTwoOptionSetValue('contact', 'contact_donotemail')).toEqual([
                { id: '0', name: 'No' },
                { id: '1', name: 'Yes' },
            ]);

            mockOnline({ charts: [{ Value: '{CH1}', Name: 'Chart 1' }] });
            expect(await Crm.GetCharts('account')).toEqual([{ id: '{CH1}', name: 'Chart 1' }]);

            mockOnline({ object_type_code: 2 });
            expect(await Crm.GetObjectTypeCode('contact')).toEqual({ object_type_code: 2 });

            mockOnline({ languagecode: 1066 });
            expect(await Crm.GetLanguageCode()).toBe(1066);

            mockOnline({ formxml: '<form/>', languagecode: 1033 });
            expect(await Crm.GetForm('{F1}')).toEqual({ formxml: '<form/>', languagecode: 1033 });

            // UI helpers online
            Crm.ShowProcessing();
            Crm.ShowProcessing('Saving...');
            Crm.HideProcessing();
            Crm.ShowAlert('Hello');
            const okCb = vi.fn();
            const errCb = vi.fn();
            Crm.ShowAlertWithCallback('Hi', okCb, errCb);
            expect(await Crm.ShowConfirm('Sure?')).toEqual({ confirmed: true });

            expect(window.Xrm.Utility.showProgressIndicator).toHaveBeenCalledWith('Processing ...');
            expect(window.Xrm.Utility.showProgressIndicator).toHaveBeenCalledWith('Saving...');
            expect(window.Xrm.Utility.closeProgressIndicator).toHaveBeenCalledTimes(1);
            expect(window.Xrm.Navigation.openAlertDialog).toHaveBeenCalledTimes(2);

            // Offline paths
            delete window.Xrm;
            expect(await Crm.GetVisualizationId('account', 'c')).toBe(GUID.EMPTY);
            expect(await Crm.GetViewName('account', '{V1}')).toBe('Account Lookup View');
            expect(await Crm.GetGlobalOptionSet()).toEqual([{ id: 'pl_globaloptionset', name: 'pl_globaloptionset' }]);
            expect(await Crm.IsGlobalOptionSet('pl_globaloptionset')).toBe(true);
            expect(await Crm.IsGlobalOptionSet('other')).toBe(false);
            expect(await Crm.ParseLocalOptionSet('x')).toEqual({ entity_logical_name: 'contact', option_set_name: 'donotemail' });
            expect(await Crm.GetGlobalOptionSetValue('x')).toHaveLength(2);
            expect(await Crm.GetLocalOptionSet('account')).toEqual([{ id: 'account_accountcategorycode', name: 'account_accountcategorycode' }]);
            expect(await Crm.GetLocalOptionSetValue('account', 'x')).toHaveLength(2);
            expect(await Crm.GetLocalTwoOptionSet('contact')).toEqual([{ id: 'contact_donotemail', name: 'contact_donotemail' }]);
            expect(await Crm.GetLocalTwoOptionSetValue('contact', 'x')).toHaveLength(2);
            expect(await Crm.GetCharts('account')).toEqual([{ id: GUID.EMPTY, name: 'New Accounts By Month' }]);
            expect(await Crm.GetObjectTypeCode('account')).toEqual({ object_type_code: 1 });
            expect(await Crm.GetLanguageCode()).toBe(1033);
            expect(await Crm.GetForm('{F1}')).toEqual({ formxml: '', languagecode: 1033, logicalname: '', description: '', fulldescription: '' });
            expect(() => Crm.ShowProcessing()).not.toThrow();
            expect(() => Crm.HideProcessing()).not.toThrow();
            expect(() => Crm.ShowAlert('offline')).not.toThrow();
            expect(() => Crm.ShowAlertWithCallback('offline', okCb, errCb)).not.toThrow();
        });
    });

    describe('src/xmlParser.js - edge cases', () => {
        it('handles empty/non-string input, plain text elements, mixed content, and null serialize', () => {
            expect(parseXmlToObject('')).toEqual({});
            expect(parseXmlToObject('   ')).toEqual({});
            expect(parseXmlToObject(null)).toEqual({});
            expect(serializeXmlNode(null)).toBe('');
            expect(serializeXmlNode({})).toBe('');

            const parsed = parseXmlToObject('<root>outer text<child>inner</child><child>inner2</child></root>');
            expect(parsed.root._).toBe('outer text');
            expect(parsed.root.child).toEqual(['inner', 'inner2']);
        });
    });

    describe('src/traits.js - text-readonly and text-area', () => {
        it('creates labels and inputs for both custom trait types', () => {
            const registered = {};
            const editor = {
                Traits: { addType: (name, def) => { registered[name] = def; } },
                getConfig: () => ({ pStylePrefix: 'gjs-' }),
            };
            loadTraits(editor);

            const roLabel = registered['text-readonly'].createLabel({
                label: 'Id',
                trait: { model: { attributes: { tooltip: 'A & B' } } },
            });
            expect(roLabel).toContain('title="A &amp; B"');
            expect(roLabel).toContain('gjs-label');

            const roCtx = {
                model: { get: (k) => (k === 'default' ? 'def' : ''), set: vi.fn() },
                getModelValue: () => undefined,
            };
            const roInput = registered['text-readonly'].getInputEl.call(roCtx);
            expect(roInput.placeholder).toBe('def');
            // Calling second time returns cached inputEl
            expect(registered['text-readonly'].getInputEl.call(roCtx)).toBe(roInput);

            const taLabel = registered['text-area'].createLabel({
                label: 'Desc',
                trait: { model: { attributes: { tooltip: 'Tip' } } },
            });
            expect(taLabel).toContain('title="Tip"');

            const taCtx = {
                model: { attributes: { rows: 4 }, set: vi.fn() },
                getModelValue: () => 'hello',
            };
            const taInput = registered['text-area'].getInputEl.call(taCtx);
            expect(taInput.tagName).toBe('TEXTAREA');
            expect(taInput.rows).toBe(4);
            expect(taInput.value).toBe('hello');
            expect(registered['text-area'].getInputEl.call(taCtx)).toBe(taInput);

            const taCtxDefault = {
                model: { attributes: {}, set: vi.fn() },
                getModelValue: () => undefined,
            };
            const taInputDefault = registered['text-area'].getInputEl.call(taCtxDefault);
            expect(taInputDefault.rows).toBe(2);
        });
    });

    describe('src/blocks.js & src/panels.js', () => {
        it('loadBlocks registers all block definitions', () => {
            const added = [];
            loadBlocks({ BlockManager: { add: (id, cfg) => added.push({ id, cfg }) } });
            expect(added).toHaveLength(BLOCK_DEFINITIONS.length);
            expect(added[0].id).toBe('block_parameter');
        });

        it('loadPanels registers options_left, buttons, and removes default buttons', () => {
            const panels = {
                addPanel: vi.fn(),
                addButton: vi.fn(),
                removeButton: vi.fn(),
            };
            loadPanels({ Panels: panels });
            expect(panels.addPanel).toHaveBeenCalledWith({ id: 'options_left', visible: true });
            expect(panels.addButton).toHaveBeenCalledTimes(11);
            expect(panels.removeButton).toHaveBeenCalledTimes(7);
        });
    });

    describe('src/commands_button.js', () => {
        const makeComp = (attrs = {}, traitsMap = {}) => ({
            getAttributes: () => attrs,
            getTrait: (name) => traitsMap[name],
        });

        const makeTrait = (initialVal = '') => {
            let val = initialVal;
            return {
                el: document.createElement('button'),
                getValue: () => val,
                setValue: vi.fn((v) => { val = v; }),
            };
        };

        it('covers ToolbarFindEvent, library, entity, and view button commands online & offline', async () => {
            const cmds = {};
            const eventComp = makeComp({ uniqueid: 'EV-1' });
            let selected = null;
            const editor = {
                Commands: { add: (id, def) => { cmds[id] = def; } },
                getSelected: () => selected,
                getWrapper: () => ({ find: (sel) => (sel === '.DDBEvent' ? [eventComp] : []) }),
                select: vi.fn(),
            };
            loadCommandsButtons(editor);

            // ToolbarFindEvent: no selection, empty eventid, matching eventid
            cmds[Const.ToolbarFindEvent].run(editor);
            selected = makeComp({});
            cmds[Const.ToolbarFindEvent].run(editor);
            selected = makeComp({ eventid: 'EV-1' });
            cmds[Const.ToolbarFindEvent].run(editor);
            expect(editor.select).toHaveBeenCalledWith(eventComp);

            // Offline fallback for library, entity, view
            selected = null;
            await cmds.trait_button_select_library.run(editor);
            await cmds.trait_button_select_entity.run(editor);
            await cmds.trait_button_select_viewids.run(editor);

            const libTrait = makeTrait();
            const btnLibTrait = makeTrait();
            const entTrait = makeTrait('account');
            const btnEntTrait = makeTrait();
            const viewTrait = makeTrait();
            const btnViewTrait = makeTrait();
            selected = makeComp({}, {
                lib: libTrait,
                button_lib: btnLibTrait,
                entitylogicalname: entTrait,
                button_entitylogicalname: btnEntTrait,
                viewids: viewTrait,
                button_viewids: btnViewTrait,
            });

            await cmds.trait_button_select_library.run(editor);
            expect(libTrait.setValue).toHaveBeenCalledWith('pl_/js/dialog.js');
            expect(btnLibTrait.el.textContent).toBe('pl_/js/dialog.js');

            await cmds.trait_button_select_entity.run(editor);
            expect(entTrait.setValue).toHaveBeenCalledWith('account');

            await cmds.trait_button_select_viewids.run(editor);
            expect(viewTrait.setValue).toHaveBeenCalledWith(GUID.EMPTY);

            // Online success for library, entity, view
            window.Xrm = {
                WebApi: {
                    online: {
                        execute: vi.fn().mockResolvedValue({
                            ok: true,
                            json: async () => ({ output: JSON.stringify({ object_type_code: 1 }) }),
                        }),
                    },
                },
                Utility: {
                    lookupObjects: vi.fn()
                        .mockResolvedValueOnce([{ name: 'new_/script.js' }])
                        .mockResolvedValueOnce([{ name: 'Contact' }])
                        .mockResolvedValueOnce([{ id: '{a1}', name: 'View A' }, { id: '{b2}', name: 'View B' }]),
                },
            };

            await cmds.trait_button_select_library.run(editor);
            expect(libTrait.setValue).toHaveBeenCalledWith('new_/script.js');

            await cmds.trait_button_select_entity.run(editor);
            expect(entTrait.setValue).toHaveBeenCalledWith('contact');

            await cmds.trait_button_select_viewids.run(editor);
            expect(viewTrait.setValue).toHaveBeenCalledWith('{A1},{B2}');
            expect(btnViewTrait.el.textContent).toBe('View A,View B');

            // Online error (user cancels lookupObjects) -> should NOT populate offline fallback
            window.Xrm.Utility.lookupObjects = vi.fn().mockRejectedValue(new Error('cancelled'));
            libTrait.setValue.mockClear();
            entTrait.setValue.mockClear();
            viewTrait.setValue.mockClear();
            await cmds.trait_button_select_library.run(editor);
            await cmds.trait_button_select_entity.run(editor);
            await cmds.trait_button_select_viewids.run(editor);
            expect(libTrait.setValue).not.toHaveBeenCalled();
            expect(entTrait.setValue).not.toHaveBeenCalled();
            expect(viewTrait.setValue).not.toHaveBeenCalled();

            // Missing entity trait guard
            selected = makeComp({}, {});
            await cmds.trait_button_select_viewid_01.run(editor);
        });
    });

    describe('src/helper.js - remaining helpers & GetFormXml', () => {
        it('covers msg, msgInformation, PCF/OnChange checks, ShowHideLogicalName, and GetFormXml', () => {
            // msg offline & online
            const cb = vi.fn();
            Helper.msg({}, 'hi', cb);
            expect(cb).toHaveBeenCalledTimes(1);

            window.Xrm = { Navigation: { openAlertDialog: vi.fn() } };
            Helper.msg({}, 'online hi', cb);
            expect(window.Xrm.Navigation.openAlertDialog).toHaveBeenCalledTimes(1);

            // msgInformation
            const modalOnce = vi.fn((_ev, fn) => fn());
            const infoCb = vi.fn();
            Helper.msgInformation({
                Modal: {
                    setTitle: vi.fn(),
                    setContent: vi.fn(),
                    open: () => ({ getModel: () => ({ once: modalOnce }) }),
                },
            }, 'info', infoCb);
            expect(infoCb).toHaveBeenCalledTimes(1);

            // PCF & OnChange checks
            expect(Helper.isComponentSupportPCF({ is: (t) => t === 'ControlChartComponent' })).toBe(true);
            expect(Helper.isComponentSupportPCF({ is: () => false })).toBe(false);
            expect(Helper.isComponentSupportOnChange({ is: (t) => t === 'ControlTextBoxComponent' })).toBe(true);
            expect(Helper.isComponentSupportOnChange({ is: () => false })).toBe(false);

            // ShowHideLogicalName
            expect(Helper.ShowHideLogicalName({}, null)).toBe('');
            expect(Helper.ShowHideLogicalName({ Panels: { getButton: () => ({ get: () => true }) } }, 'PL_Name')).toBe("<span class='LogicalName'>pl_name</span>");
            expect(Helper.ShowHideLogicalName({ Panels: { getButton: () => ({ active: true }) } }, 'PL_Name')).toBe("<span class='LogicalName'>pl_name</span>");
            expect(Helper.ShowHideLogicalName({ Panels: { getButton: () => ({ active: false }) } }, 'PL_Name')).toBe('');

            // GetFormXml with all metadata children and all 11 controlDescriptions
            const makeAttrComp = (attrs) => ({ getAttributes: () => attrs });
            const wrapperMap = {
                '.DDBControlAdvFind': [makeAttrComp({ uniqueid: 'U1', para_entitylogicalname: 'p1', para_fetchxml: 'p2', para_isvalid: 'p3', para_validationerrormessage: 'p4' })],
                '.DDBControlAdvFindAndResult': [makeAttrComp({ uniqueid: 'U2', para_entitylogicalname: 'p1', para_fetchxml: 'p2' })],
                '.DDBControlAdvFindResult': [makeAttrComp({ uniqueid: 'U3', para_entitylogicalname: 'p1', para_fetchxml: 'p2', para_layout_xml: 'p3', para_selected_records: 'p4' })],
                '.DDBControlUpload': [makeAttrComp({ uniqueid: 'U4', logicalname: 'pl_up', para_attachment_file_name: 'p1', para_uploaded_file_size: 'p2' })],
                '.DDBControlRichTextBox': [makeAttrComp({ uniqueid: 'U5', lib: 'pl_/cfg.json' }), makeAttrComp({ uniqueid: 'U5b', lib: '' })],
                '.DDBControlEntityOptionSet': [makeAttrComp({ uniqueid: 'U6', para_entitylogicalname: 'p1' })],
                '.DDBControlDateTime': [makeAttrComp({ uniqueid: 'U7', datetimetype: 'Time', logicalname: 'pl_t' }), makeAttrComp({ uniqueid: 'U7b', datetimetype: 'Date', logicalname: 'pl_d' })],
                '.DDBControlUnknown': [makeAttrComp({ control_description: '<controlDescription forControl="{U8}"/>' }), makeAttrComp({ control_description: '' })],
                '.DDBControlMultiselectLookup': [makeAttrComp({ uniqueid: 'U9', para_targetentities: 'p1', para_selectedentities: 'p2', para_isdisabled: 'p3', para_disablemru: 'p4' })],
                '.DDBControlTextBox': [makeAttrComp({ uniqueid: 'U10', textboxtype: 'Phone', logicalname: 'pl_ph' }), makeAttrComp({ uniqueid: 'U10b', textboxtype: 'Text', logicalname: 'pl_tx' })],
                '.DDBControlTwoOptions': [makeAttrComp({ uniqueid: 'U11', twooptionstype: 'Toggle', logicalname: 'pl_tg' }), makeAttrComp({ uniqueid: 'U11b', twooptionstype: 'Checkbox', logicalname: 'pl_cb' })],
            };
            const metaChildren = [
                { is: (t) => t === 'ParameterComponent', toFormXml: () => '<querystringparameter name="p1" type="SafeString"/>' },
                { is: (t) => t === 'EventComponent', toFormXml: () => '<event name="onload"/>' },
                { is: (t) => t === 'JavaScriptComponent', toFormXml: () => '<jscriptfile src="pl_/a.js"/>' },
            ];
            const editor = {
                getComponents: () => [
                    { attributes: { type: 'MetadataComponent' }, components: () => metaChildren },
                    { attributes: { type: 'HeaderComponent' }, toFormXml: () => '<header id="{H}"/>' },
                    { attributes: { type: 'TabsComponent' }, toFormXml: () => '<tabs/>' },
                    { attributes: { type: 'FooterComponent' }, toFormXml: () => '<footer id="{F}"/>' },
                ],
                getWrapper: () => ({ find: (sel) => wrapperMap[sel] || [] }),
            };

            const xml = Helper.GetFormXml(editor);
            expect(xml).toContain('<formparameters>');
            expect(xml).toContain('<events>');
            expect(xml).toContain('<clientresources>');
            expect(xml).toContain('<controlDescriptions>');
            expect(xml).toContain('MscrmControls.FieldControls.ToggleControl');

            // Empty editor without metadata or wrapper
            const emptyXml = Helper.GetFormXml({
                getComponents: () => [],
                getWrapper: () => null,
            });
            expect(emptyXml).toBe('<form></form>');
        });
    });

    describe('src/index.js - plugin registration & lifecycle events', () => {
        it('covers regenerateClonedIds for all component types', () => {
            expect(() => regenerateClonedIds(null)).not.toThrow();

            const cases = [
                { type: 'EventComponent', attrs: { uniqueid: 'OLD', func: 'f' }, check: (a) => a.func === '' && a.uniqueid !== 'OLD' },
                { type: 'ParameterComponent', attrs: { logicalname: 'p' }, check: (a) => a.logicalname === '' },
                { type: 'JavaScriptComponent', attrs: { lib: 'l' }, check: (a) => a.lib === '' },
                { type: 'ButtonComponent', attrs: { logicalname: 'b' }, check: (a) => a.logicalname === '' },
                { type: 'TabComponent', attrs: { id: 'OLD' }, check: (a) => a.id !== 'OLD' },
                { type: 'TabComponent', attrs: {}, check: (a) => a.id === undefined },
            ];
            for (const c of cases) {
                const attrs = { ...c.attrs };
                const comp = {
                    is: (t) => t === c.type,
                    get: () => c.type,
                    getAttributes: () => attrs,
                    setAttributes: (next) => Object.assign(attrs, next),
                    components: () => [],
                };
                regenerateClonedIds(comp);
                expect(c.check(attrs)).toBe(true);
            }
        });

        it('registers plugin and handles load, component:clone, component:add, component:selected', () => {
            const handlers = {};
            const openBlocksBtn = { set: vi.fn() };
            const firstComp = { id: 'first' };
            const wrapperItems = {
                '.DDBEvent': [
                    { getAttributes: () => ({ uniqueid: 'E1', eventtype: 'onload', func: 'OnLoad' }) },
                    { getAttributes: () => ({ uniqueid: 'E2', eventtype: 'onclick', func: 'OnClick' }) },
                ],
                '.DDBParameter': [
                    { getAttributes: () => ({ parametertype: 'SafeString', logicalname: 'p_str' }) },
                    { getAttributes: () => ({ parametertype: 'Boolean', logicalname: 'p_bool' }) },
                    { getAttributes: () => ({ parametertype: 'Integer', logicalname: 'p_int' }) },
                ],
            };
            const editor = {
                Commands: { add: vi.fn() },
                Panels: {
                    addPanel: vi.fn(),
                    addButton: vi.fn(),
                    removeButton: vi.fn(),
                    getButton: () => openBlocksBtn,
                },
                DomComponents: {
                    addType: vi.fn(),
                    getComponents: () => ({ at: () => firstComp }),
                    getWrapper: () => ({ find: (sel) => wrapperItems[sel] || [] }),
                },
                BlockManager: { add: vi.fn() },
                Traits: { addType: vi.fn() },
                addComponents: vi.fn(),
                select: vi.fn(),
                on: (ev, fn) => { handlers[ev] = fn; },
            };

            pluginEntry(editor, {});

            // load
            handlers.load();
            expect(openBlocksBtn.set).toHaveBeenCalledWith('active', true);
            expect(editor.addComponents).toHaveBeenCalledWith(Const.NewDDB);
            expect(editor.select).toHaveBeenCalledWith(firstComp);

            // component:clone
            const cloneAttrs = { logicalname: 'p' };
            handlers['component:clone']({
                is: (t) => t === 'ParameterComponent',
                getAttributes: () => cloneAttrs,
                setAttributes: (a) => Object.assign(cloneAttrs, a),
                components: () => [],
            });
            expect(cloneAttrs.logicalname).toBe('');

            // component:add limits
            const testAddLimit = (type, selector, count, parentType = 'TabComponent') => {
                const remove = vi.fn();
                const comp = {
                    is: (t) => t === type,
                    remove,
                    parent: () => ({
                        is: (t) => t === parentType,
                        find: (s) => (s === selector ? new Array(count).fill({}) : []),
                    }),
                };
                handlers['component:add'](comp);
                expect(remove).toHaveBeenCalledTimes(1);
            };
            handlers['component:add']({ parent: () => null });
            testAddLimit('HeaderComponent', '.DDBHeader', 2);
            testAddLimit('FooterComponent', '.DDBFooter', 2);
            testAddLimit('TabHeaderComponent', '.DDBTabHeader', 2);
            testAddLimit('TabFooterComponent', '.DDBTabFooter', 2);
            testAddLimit('SectionComponent', '.DDBSection', 4);
            testAddLimit('LabelComponent', '.DDBLabel', 3, 'HeaderComponent');

            // component:selected
            const makeTraits = (names) => {
                const map = {};
                names.forEach((n) => { map[n] = { set: vi.fn() }; });
                return {
                    map,
                    where: ({ name }) => (map[name] ? [map[name]] : []),
                };
            };

            const metaTraits = makeTraits(['eventid']);
            handlers['component:selected']({ is: (t) => t === 'MetadataComponent', get: () => metaTraits });
            expect(metaTraits.map.eventid.set).toHaveBeenCalledWith('options', [
                { id: '', name: ' ' },
                { id: 'E1', name: 'OnLoad' },
            ]);

            const btnTraits = makeTraits(['eventid']);
            handlers['component:selected']({ is: (t) => t === 'ButtonComponent', get: () => btnTraits });
            expect(btnTraits.map.eventid.set).toHaveBeenCalledWith('options', [
                { id: '', name: ' ' },
                { id: 'E2', name: 'OnClick' },
            ]);

            const advTraits = makeTraits(['para_fetchxml', 'para_isvalid', 'para_uploaded_file_size']);
            handlers['component:selected']({ is: (t) => t === 'ControlAdvFindComponent', get: () => advTraits });
            expect(advTraits.map.para_fetchxml.set).toHaveBeenCalledWith('options', [{ id: 'p_str', name: 'p_str' }]);
            expect(advTraits.map.para_isvalid.set).toHaveBeenCalledWith('options', [{ id: 'p_bool', name: 'p_bool' }]);
            expect(advTraits.map.para_uploaded_file_size.set).toHaveBeenCalledWith('options', [{ id: 'p_int', name: 'p_int' }]);

            const eosTraits = makeTraits(['para_entitylogicalname']);
            handlers['component:selected']({ is: (t) => t === 'ControlEntityOptionSetComponent', get: () => eosTraits });
            expect(eosTraits.map.para_entitylogicalname.set).toHaveBeenCalledWith('options', [{ id: 'p_str', name: 'p_str' }]);

            const wrapperComp = { is: (t) => t === 'wrapper', set: vi.fn() };
            handlers['component:selected'](wrapperComp);
            expect(wrapperComp.set).toHaveBeenCalledWith('badgable', false);
        });
    });
});
