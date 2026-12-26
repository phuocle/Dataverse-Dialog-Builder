import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMockEditor } from './testHarness';
import loadCommands from '../src/commands';
import loadPanels from '../src/panels';
import registerSnippetCommand, {
    getParamSpec,
    escapeJsSingleQuote,
    extractDialogSnippetContext,
    buildOpenDialogSnippet,
    copyToClipboard,
} from '../src/commands/snippet';
import registerCloneCommand, {
    isGuidString,
    suggestCloneNames,
    validateCloneInput,
    remapRawControlDescription,
    collectAllComponents,
    cloneDialogInEditor,
} from '../src/commands/clone';
import Helper from '../src/helper';

describe('src/commands/snippet.js', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('resolves parameter defaults and escapes single quotes', () => {
        expect(getParamSpec('SafeString')).toEqual({ js: "''", ts: 'string' });
        expect(getParamSpec('Boolean')).toEqual({ js: 'false', ts: 'boolean' });
        expect(getParamSpec('Integer')).toEqual({ js: '0', ts: 'number' });
        expect(getParamSpec('PositiveInteger')).toEqual({ js: '1', ts: 'number' });
        expect(getParamSpec('UniqueId').ts).toBe('string');
        expect(getParamSpec('DateTime').js).toBe('new Date().toISOString()');
        expect(getParamSpec('EntityType').js).toBe("'account'");
        expect(getParamSpec('Object')).toEqual({ js: '{}', ts: 'Record<string, unknown>' });
        expect(getParamSpec('UnknownType')).toEqual({ js: "''", ts: 'unknown' });
        expect(escapeJsSingleQuote("a'b\\c")).toBe("a\\'b\\\\c");
        expect(escapeJsSingleQuote(null)).toBe('');
    });

    it('extracts dialog snippet context with parameters and tabs', () => {
        const fakeEditor = {
            getComponents: () => [
                {
                    attributes: { type: 'MetadataComponent' },
                    getAttributes: () => ({ logicalname: 'new_assign_dialog', description: 'Assign Dialog' }),
                    components: () => [
                        {
                            is: (t) => t === 'ParameterComponent',
                            getAttributes: () => ({ logicalname: 'param_id', parametertype: 'UniqueId' }),
                        },
                        {
                            is: (t) => t === 'ParameterComponent',
                            getAttributes: () => ({ logicalname: 'param_fallback', parametertype: '' }),
                        },
                        {
                            is: (t) => t === 'ParameterComponent',
                            getAttributes: () => ({ logicalname: '   ', parametertype: 'SafeString' }),
                        },
                        {
                            is: () => false,
                        },
                    ],
                },
            ],
            getWrapper: () => ({
                find: () => [
                    { getAttributes: () => ({ logicalname: 'tab_step1' }) },
                    { getAttributes: () => ({ logicalname: '' }) },
                    { getAttributes: () => ({ logicalname: 'tab_step2' }) },
                ],
            }),
        };

        const ctx = extractDialogSnippetContext(fakeEditor);
        expect(ctx).toEqual({
            logicalname: 'new_assign_dialog',
            description: 'Assign Dialog',
            parameters: [
                { name: 'param_id', type: 'UniqueId' },
                { name: 'param_fallback', type: 'SafeString' },
            ],
            tabs: ['tab_step1', 'tab_step2'],
        });

        const emptyCtx = extractDialogSnippetContext({});
        expect(emptyCtx).toEqual({
            logicalname: 'new_dialog',
            description: '',
            parameters: [],
            tabs: [],
        });
    });

    it('builds JS and TS snippets for empty and parameterized multi-tab dialogs', () => {
        const jsEmpty = buildOpenDialogSnippet({ logicalname: '', description: '', parameters: [], tabs: [] }, 'js', { position: 2, width: 500, height: 300 });
        expect(jsEmpty).toContain('// Dialog: ');
        expect(jsEmpty).toContain('position: 2, width: 500, height: 300');
        expect(jsEmpty).toContain('const dialogParameters = {};');
        expect(jsEmpty).toContain("await Xrm.Navigation.openDialog('new_dialog', dialogOptions, dialogParameters);");

        const tsEmpty = buildOpenDialogSnippet({ logicalname: 'new_simple', description: 'Simple', parameters: [], tabs: ['tab_1'] }, 'ts', { position: 1, width: 0, height: -5 });
        expect(tsEmpty).toContain('// Dialog: Simple (new_simple)');
        expect(tsEmpty).toContain('width: 600, height: 450');
        expect(tsEmpty).toContain('const dialogParameters: Record<string, unknown> = {};');
        expect(tsEmpty).not.toContain('interface DialogParameters');

        const tsParams = buildOpenDialogSnippet({
            logicalname: 'new_wizard',
            description: 'Wizard',
            parameters: [
                { name: 'param_name', type: 'SafeString' },
                { name: 'param_count', type: 'Integer' },
            ],
            tabs: ['tab_1', 'tab_2'],
        }, 'ts');
        expect(tsParams).toContain('interface DialogParameters {');
        expect(tsParams).toContain('param_name: string;');
        expect(tsParams).toContain('param_count: number;');
        expect(tsParams).toContain('const dialogParameters: DialogParameters = {');
        expect(tsParams).toContain('formContext.ui.moveTo');

        const jsParams = buildOpenDialogSnippet({
            logicalname: 'new_wizard',
            description: 'Wizard',
            parameters: [{ name: 'param_flag', type: 'Boolean' }],
            tabs: ['tab_1'],
        }, 'js');
        expect(jsParams).toContain('param_flag: false, // Boolean');
    });

    it('copies to clipboard via navigator.clipboard and via textarea fallback', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            value: { writeText },
            configurable: true,
        });
        expect(await copyToClipboard('hello')).toBe(true);
        expect(writeText).toHaveBeenCalledWith('hello');

        Object.defineProperty(navigator, 'clipboard', {
            value: undefined,
            configurable: true,
        });
        document.execCommand = vi.fn().mockReturnValue(true);
        expect(await copyToClipboard('fallback')).toBe(true);
        expect(document.execCommand).toHaveBeenCalledWith('copy');

        document.execCommand = undefined;
        expect(await copyToClipboard('no-exec')).toBe(false);
    });

    it('runs command_snippet modal, toggles JS/TS, updates options, copies, and closes cleanly', async () => {
        vi.useFakeTimers();
        const modalHandlers = {};
        let modalContent = null;
        const setActive = vi.fn();
        const stopCommand = vi.fn();
        const closeModal = vi.fn();
        const commands = {};
        const fakeEditor = {
            Commands: { add: (id, def) => { commands[id] = def; } },
            Panels: { getButton: () => ({ set: setActive }) },
            Modal: {
                open: ({ content }) => {
                    modalContent = content;
                    return {
                        onceClose: (cb) => { modalHandlers.close = cb; },
                    };
                },
                close: closeModal,
            },
            stopCommand,
            getComponents: () => [
                {
                    attributes: { type: 'MetadataComponent' },
                    getAttributes: () => ({ logicalname: 'pl_demo', description: 'Demo' }),
                    components: () => [
                        {
                            is: (t) => t === 'ParameterComponent',
                            getAttributes: () => ({ logicalname: 'p_id', parametertype: 'SafeString' }),
                        },
                    ],
                },
            ],
            getWrapper: () => ({ find: () => [] }),
        };

        registerSnippetCommand(fakeEditor);
        const sender = { set: vi.fn() };
        commands.command_snippet.run(fakeEditor, sender);
        expect(modalContent).toBeTruthy();

        const buttons = modalContent.querySelectorAll('button');
        const [btnJs, btnTs, btnCopy] = buttons;
        const select = modalContent.querySelector('select');
        const inputs = modalContent.querySelectorAll('input');
        const textarea = modalContent.querySelector('textarea');

        expect(textarea.value).toContain('async function openDialog()');

        btnTs.click();
        expect(textarea.value).toContain('export async function openDialog(): Promise<void>');

        btnJs.click();
        expect(textarea.value).toContain('async function openDialog()');

        select.value = '2';
        select.dispatchEvent(new Event('change'));
        inputs[0].value = '720';
        inputs[0].dispatchEvent(new Event('input'));
        inputs[1].value = '540';
        inputs[1].dispatchEvent(new Event('input'));
        expect(textarea.value).toContain('position: 2, width: 720, height: 540');

        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        btnCopy.click();
        await vi.advanceTimersByTimeAsync(10);
        expect(btnCopy.textContent).toBe('Copied!');
        await vi.advanceTimersByTimeAsync(1600);
        expect(btnCopy.textContent).toBe('Copy to Clipboard');

        writeText.mockRejectedValueOnce(new Error('denied'));
        btnCopy.click();
        await vi.advanceTimersByTimeAsync(10);
        expect(btnCopy.textContent).toBe('Copy failed');

        modalHandlers.close();
        expect(sender.set).toHaveBeenCalledWith('active', false);
        expect(stopCommand).toHaveBeenCalledWith('command_snippet');

        commands.command_snippet.stop(fakeEditor);
        expect(setActive).toHaveBeenCalledWith('active', false);
        expect(closeModal).toHaveBeenCalled();
        vi.useRealTimers();
    });
});

describe('src/commands/clone.js', () => {
    beforeEach(() => {
        window.Xrm = undefined;
    });

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('detects GUID strings, suggests clone names, and validates clone inputs', () => {
        expect(isGuidString('{11111111-2222-3333-4444-555555555555}')).toBe(true);
        expect(isGuidString('11111111-2222-3333-4444-555555555555')).toBe(true);
        expect(isGuidString('not-a-guid')).toBe(false);
        expect(isGuidString(null)).toBe(false);

        expect(suggestCloneNames('', '')).toEqual({
            logicalname: 'new_dialog_copy',
            description: 'Cloned Dialog',
        });
        expect(suggestCloneNames('pl_assign', 'Assign')).toEqual({
            logicalname: 'pl_assign_copy',
            description: 'Assign (Copy)',
        });
        expect(suggestCloneNames('pl_assign_copy', 'Assign')).toEqual({
            logicalname: 'pl_assign_copy_2',
            description: 'Assign (Copy)',
        });
        expect(suggestCloneNames('closeopportunity', 'Close')).toEqual({
            logicalname: 'new_closeopportunity_copy',
            description: 'Close (Copy)',
        });

        expect(validateCloneInput('invalid', 'Desc', 'pl_a').valid).toBe(false);
        expect(validateCloneInput('pl_a', 'Desc', 'pl_a').valid).toBe(false);
        expect(validateCloneInput('pl_b', '   ', 'pl_a').valid).toBe(false);
        expect(validateCloneInput('PL_B', 'New Desc', 'pl_a')).toEqual({
            valid: true,
            logicalname: 'pl_b',
            description: 'New Desc',
        });
    });

    it('remaps raw control_description XML GUIDs cleanly', () => {
        const oldUid = '11111111-1111-1111-1111-111111111111';
        const newUid = '22222222-2222-2222-2222-222222222222';
        const xml = `<controlDescription forControl='{${oldUid.toLowerCase()}}'><customControl name='Test' /></controlDescription>`;
        expect(remapRawControlDescription(xml, `{${oldUid}}`, newUid))
            .toBe(`<controlDescription forControl='{${newUid}}'><customControl name='Test' /></controlDescription>`);
        expect(remapRawControlDescription('', oldUid, newUid)).toBe('');
    });

    it('clones a full dialog in GrapesJS, regenerating all GUIDs and remapping events & raw controlDescriptions', () => {
        const oldEventId = 'AAAAAAAA-AAAA-AAAA-AAAA-AAAAAAAAAAAA';
        const oldCellId = 'BBBBBBBB-BBBB-BBBB-BBBB-BBBBBBBBBBBB';
        const oldCtrlUid = 'CCCCCCCC-CCCC-CCCC-CCCC-CCCCCCCCCCCC';
        const oldUnkUid = 'DDDDDDDD-DDDD-DDDD-DDDD-DDDDDDDDDDDD';
        const oldTabId = 'EEEEEEEE-EEEE-EEEE-EEEE-EEEEEEEEEEEE';

        const makeNode = (type, attrs, children = []) => {
            const state = { ...attrs };
            const traits = {};
            Object.keys(attrs).forEach((k) => {
                traits[k] = { setValue: vi.fn((v) => { state[k] = v; }) };
            });
            return {
                attributes: { type },
                is: (t) => t === type,
                getAttributes: () => ({ ...state }),
                addAttributes: (u) => Object.assign(state, u),
                getTrait: (k) => traits[k],
                components: () => children,
                view: { render: vi.fn() },
            };
        };

        const evtComp = makeNode('EventComponent', { uniqueid: oldEventId });
        const evtEmptyComp = makeNode('EventComponent', { uniqueid: '' });
        const metaComp = makeNode('MetadataComponent', {
            logicalname: 'pl_orig',
            description: 'Original',
            eventid: oldEventId,
        }, [evtComp, evtEmptyComp]);
        const btnComp = makeNode('ControlButtonComponent', {
            id: oldCellId,
            uniqueid: oldCtrlUid,
            eventid: oldEventId,
        });
        const btnUnmapped = makeNode('ControlButtonComponent', {
            id: 'not-a-guid',
            eventid: '99999999-9999-9999-9999-999999999999',
        });
        const unkComp = makeNode('ControlUnknownComponent', {
            uniqueid: oldUnkUid,
            control_description: `<controlDescription forControl='{${oldUnkUid}}'></controlDescription>`,
        });
        const tabComp = makeNode('TabComponent', { id: oldTabId }, [btnComp, btnUnmapped, unkComp, null]);

        const select = vi.fn();
        const fakeEditor = {
            getComponents: () => [metaComp, tabComp],
            select,
        };

        let seq = 1;
        const nextGuid = () => `00000000-0000-0000-0000-${String(seq++).padStart(12, '0')}`;

        expect(collectAllComponents({}).length).toBe(0);

        const res = cloneDialogInEditor(fakeEditor, { logicalname: 'pl_cloned', description: 'Cloned' }, nextGuid);
        expect(res).toEqual({
            logicalname: 'pl_cloned',
            description: 'Cloned',
            regeneratedIds: 6,
            remappedEvents: 2,
        });
        expect(evtComp.getAttributes().uniqueid).toBe('00000000-0000-0000-0000-000000000001');
        expect(metaComp.getAttributes().eventid).toBe('00000000-0000-0000-0000-000000000001');
        expect(btnComp.getAttributes().eventid).toBe('00000000-0000-0000-0000-000000000001');
        expect(metaComp.getAttributes().logicalname).toBe('pl_cloned');
        expect(metaComp.getAttributes().description).toBe('Cloned');
        expect(tabComp.getAttributes().id).not.toBe(oldTabId);
        expect(btnComp.getAttributes().id).not.toBe(oldCellId);
        expect(btnComp.getAttributes().uniqueid).not.toBe(oldCtrlUid);
        expect(unkComp.getAttributes().control_description).toContain(unkComp.getAttributes().uniqueid);
        expect(select).toHaveBeenCalledWith(metaComp);

        // Also works when MetadataComponent is absent
        const emptyRes = cloneDialogInEditor({ getComponents: () => [] }, { logicalname: 'pl_x', description: 'X' });
        expect(emptyRes.regeneratedIds).toBe(0);
    });

    it('runs command_clone modal, validates errors, clones, cancels, and handles missing MetadataComponent', () => {
        vi.useFakeTimers();
        const openAlertDialog = vi.fn();
        window.Xrm = { Navigation: { openAlertDialog } };

        const commands = {};
        let modalContent = null;
        let onClose = null;
        const closeModal = vi.fn();
        const stopCommand = vi.fn();
        const setBtnActive = vi.fn();
        const sender = { set: vi.fn() };

        // Case 1: missing MetadataComponent
        const emptyEditor = {
            Commands: { add: (id, def) => { commands[id] = def; } },
            Panels: { getButton: () => ({ set: setBtnActive }) },
            Modal: { close: closeModal },
            getComponents: () => [],
            stopCommand,
        };
        registerCloneCommand(emptyEditor);
        commands.command_clone.run(emptyEditor, sender);
        vi.advanceTimersByTime(5);
        expect(openAlertDialog).toHaveBeenCalledWith(
            expect.objectContaining({ text: 'Metadata component not found.' }),
            expect.any(Object),
        );
        expect(stopCommand).toHaveBeenCalledWith('command_clone');

        // Case 2: full modal flow with MetadataComponent
        const metaState = { logicalname: 'pl_source', description: 'Source Dialog' };
        const metaComp = {
            attributes: { type: 'MetadataComponent' },
            is: (t) => t === 'MetadataComponent',
            getAttributes: () => ({ ...metaState }),
            addAttributes: (u) => Object.assign(metaState, u),
            components: () => [],
            view: { render: vi.fn() },
        };
        const editor = {
            Commands: { add: (id, def) => { commands[id] = def; } },
            Panels: { getButton: () => ({ set: setBtnActive }) },
            Modal: {
                open: ({ content }) => {
                    modalContent = content;
                    return { onceClose: (cb) => { onClose = cb; } };
                },
                close: closeModal,
            },
            getComponents: () => [metaComp],
            select: vi.fn(),
            stopCommand,
        };

        registerCloneCommand(editor);
        commands.command_clone.run(editor, sender);

        const inputs = modalContent.querySelectorAll('input');
        const [btnCancel, btnClone] = modalContent.querySelectorAll('button');
        expect(inputs[0].value).toBe('pl_source_copy');
        expect(inputs[1].value).toBe('Source Dialog (Copy)');

        // Trigger validation error (same name as current)
        inputs[0].value = 'pl_source';
        btnClone.click();
        expect(modalContent.textContent).toContain('must be different');

        // Fix name and clone
        inputs[0].value = 'pl_source_v2';
        inputs[1].value = 'Source V2';
        btnClone.click();
        expect(metaState.logicalname).toBe('pl_source_v2');
        expect(metaState.description).toBe('Source V2');
        expect(closeModal).toHaveBeenCalled();
        expect(openAlertDialog).toHaveBeenCalledWith(
            expect.objectContaining({ text: expect.stringContaining("Cloned to 'pl_source_v2'") }),
            expect.any(Object),
        );

        // Cancel button + close callback + stop
        btnCancel.click();
        onClose();
        expect(sender.set).toHaveBeenCalledWith('active', false);
        commands.command_clone.stop(editor);
        expect(setBtnActive).toHaveBeenCalledWith('active', false);
        vi.useRealTimers();
    });

    it('integrates cleanly with mock editor and produces valid XML after clone', () => {
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);
        editor.addComponents(`
            <div class="DDBMetadata" logicalname="pl_orig" description="Orig" languagecode="1033"></div>
            <div class="DDBTabs">
                <div class="DDBTab" id="11111111-1111-1111-1111-111111111111" logicalname="tab_1" label="Tab 1">
                    <div class="DDBColumn" width="100%">
                        <div class="DDBSection" id="22222222-2222-2222-2222-222222222222" logicalname="sec_1" label="Section 1">
                            <div class="DDBControlTextBox" id="33333333-3333-3333-3333-333333333333" uniqueid="44444444-4444-4444-4444-444444444444" logicalname="pl_name" label="Name"></div>
                        </div>
                    </div>
                </div>
            </div>
        `);
        const beforeXml = Helper.GetFormXml(editor);
        const res = cloneDialogInEditor(editor, { logicalname: 'pl_orig_copy', description: 'Orig (Copy)' });
        const afterXml = Helper.GetFormXml(editor);

        expect(res.logicalname).toBe('pl_orig_copy');
        expect(res.regeneratedIds).toBe(4);
        expect(afterXml).not.toBe(beforeXml);
        expect(afterXml).toContain('name="tab_1"');
    });

    it('marks cloned dialog createonly, sends create_only:true on Save & Publish, keeps flag on conflict without PublishXml, and clears flag after create', () => {
        const requests = [];
        class FakeXHR {
            open(method, url) { this.method = method; this.url = url; this.headers = {}; }
            setRequestHeader(k, v) { this.headers[k] = v; }
            send(body) { this.body = body; requests.push(this); }
        }
        const origXhr = global.XMLHttpRequest;
        global.XMLHttpRequest = FakeXHR;
        const openAlertDialog = vi.fn();
        window.Xrm = {
            Navigation: { openAlertDialog },
            Utility: {
                showProgressIndicator: vi.fn(),
                closeProgressIndicator: vi.fn(),
                getGlobalContext: () => ({
                    getVersion: () => '9.2.0.0',
                    getClientUrl: () => 'https://org.crm.dynamics.com',
                }),
            },
        };

        try {
            const editor = createMockEditor();
            loadPanels(editor);
            loadCommands(editor);
            editor.addComponents(`
                <div class="DDBMetadata" logicalname="pl_orig" description="Orig" languagecode="1033"></div>
                <div class="DDBTabs">
                    <div class="DDBTab" id="11111111-1111-1111-1111-111111111111" logicalname="tab_1" label="Tab 1"></div>
                </div>
            `);

            cloneDialogInEditor(editor, { logicalname: 'pl_existing_other', description: 'Cloned' });
            const meta = editor.getComponents().find((c) => c.attributes.type === 'MetadataComponent');
            expect(meta.getAttributes().createonly).toBe('1');

            // 1. First Save & Publish hits duplicate name error -> must send create_only:true, NOT call PublishXml, and keep createonly='1'
            editor.runCommand('command_save_publish');
            expect(requests).toHaveLength(1);
            const firstPayload = JSON.parse(JSON.parse(requests[0].body).input);
            expect(firstPayload.create_only).toBe(true);
            requests[0].readyState = 4;
            requests[0].status = 400;
            requests[0].responseText = JSON.stringify({ error: { message: "A dialog with logical name 'pl_existing_other' already exists." } });
            requests[0].onreadystatechange();
            expect(requests).toHaveLength(1); // No PublishXml call
            expect(meta.getAttributes().createonly).toBe('1');
            expect(openAlertDialog).toHaveBeenCalledWith(
                expect.objectContaining({ text: "A dialog with logical name 'pl_existing_other' already exists." }),
                expect.any(Object),
            );

            // 2. Rename to unique name and Save & Publish -> succeeds, clears createonly, and calls PublishXml
            meta.addAttributes({ logicalname: 'pl_brand_new' });
            editor.runCommand('command_save_publish');
            expect(requests).toHaveLength(2);
            const secondPayload = JSON.parse(JSON.parse(requests[1].body).input);
            expect(secondPayload.create_only).toBe(true);
            requests[1].readyState = 4;
            requests[1].status = 200;
            requests[1].responseText = JSON.stringify({ output: JSON.stringify({ ok: true, form_id: 'AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE' }) });
            requests[1].onreadystatechange();
            expect(requests).toHaveLength(3); // PublishXml called
            expect(requests[2].url).toContain('/PublishXml');
            expect(meta.getAttributes().createonly).toBe('');

            // 3. Subsequent normal Save & Publish sends create_only:false
            editor.runCommand('command_save_publish');
            expect(requests).toHaveLength(4);
            const thirdPayload = JSON.parse(JSON.parse(requests[3].body).input);
            expect(thirdPayload.create_only).toBe(false);
        } finally {
            global.XMLHttpRequest = origXhr;
        }
    });
});
