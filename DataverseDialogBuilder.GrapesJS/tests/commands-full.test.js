import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createMockEditor } from './testHarness';
import loadCommands from '../src/commands';
import loadPanels from '../src/panels';
import { loadForm, getTextBoxType, getNumberType, getDropdownType, getOptionSetType, getTwoOptionsType } from '../src/commands/open';
import Helper from '../src/helper';
import * as GUID from '../src/guid';

describe('All src/commands/* modules full coverage', () => {
    const originalXrm = window.Xrm;
    const originalXHR = globalThis.XMLHttpRequest;

    beforeEach(() => {
        delete window.Xrm;
        sessionStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        globalThis.XMLHttpRequest = originalXHR;
        if (originalXrm === undefined) delete window.Xrm;
        else window.Xrm = originalXrm;
    });

    it('command_code opens modal with formatted HTML & XML and closes cleanly', () => {
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);
        const sender = { set: vi.fn() };

        editor.runCommand('command_code', sender);
        expect(editor.Modal.title).toBe('CODE');
        editor.Modal._triggerClose();
        expect(sender.set).toHaveBeenCalledWith('active', false);
        expect(editor.Modal.close).toHaveBeenCalled();
    });

    it('misc commands: command_about, command_github, command_new, command_logicalname', async () => {
        vi.useFakeTimers();
        const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);

        // command_about
        editor.runCommand('command_about');
        expect(editor.Modal.title).toBe('About');
        editor.Modal._triggerClose();

        // command_github
        editor.runCommand('command_github');
        expect(openSpy).toHaveBeenCalledWith('https://github.com/phuocle/Dataverse-Dialog-Builder', '_blank', 'noopener,noreferrer');
        vi.advanceTimersByTime(5);

        // command_new (offline -> confirmed via offline: true)
        await editor.runCommand('command_new');
        vi.advanceTimersByTime(5);
        expect(editor.getComponents().length).toBeGreaterThan(0);

        // command_logicalname
        const first = editor.getComponents()[0];
        editor.runCommand('command_logicalname');
        editor.stopCommand('command_logicalname');
        expect(first.view.render).toHaveBeenCalledTimes(2);
        vi.useRealTimers();
    });

    it('command_preview covers offline, empty session, demo dialog, and custom dialog', async () => {
        vi.useFakeTimers();
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);

        // Offline
        await editor.runCommand('command_preview');
        vi.advanceTimersByTime(5);

        const openDialog = vi.fn().mockResolvedValue({});
        window.Xrm = { Navigation: { openDialog } };

        // Empty sessionStorage
        await editor.runCommand('command_preview');
        expect(openDialog).toHaveBeenCalledTimes(1);

        // Session with button_click = ok, no MetadataComponent
        sessionStorage.setItem('pl_dataversedialogbuilder_preview', JSON.stringify({ button_click: 'ok', width: 800, height: 600 }));
        await editor.runCommand('command_preview');

        // With demo MetadataComponent
        const meta = editor.addComponents(`<fieldset class="DDBMetadata" logicalname="pl_dataversedialogbuilder_demo"><legend>Metadata</legend></fieldset>`)[0];
        await editor.runCommand('command_preview');
        expect(openDialog).toHaveBeenLastCalledWith(
            'pl_dataversedialogbuilder_demo',
            { position: 1, width: 800, height: 600 },
            expect.objectContaining({ pl_para_entitylogicalname: 'account' })
        );

        // With non-demo MetadataComponent
        meta.setAttributes({ logicalname: 'pl_custom_dialog' });
        await editor.runCommand('command_preview');
        expect(openDialog).toHaveBeenLastCalledWith('pl_custom_dialog', { position: 1, width: 800, height: 600 }, {});

        editor.stopCommand('command_preview');
        vi.useRealTimers();
    });

    it('command_save_publish covers guards, 200->200 publish, 200->500 publish, empty response, bad JSON, 500 save, and network errors', async () => {
        vi.useFakeTimers();
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);

        // 1. No metadata component
        await editor.runCommand('command_save_publish');
        vi.advanceTimersByTime(5);

        // 2. Metadata present, but no Xrm
        editor.addComponents(`<fieldset class="DDBMetadata" logicalname="pl_test" description="Desc" fulldescription="Full" version="1.0"><legend>Metadata</legend></fieldset>`);
        await editor.runCommand('command_save_publish');

        // Helper to mock XMLHttpRequest queue
        const installXHR = (responses) => {
            let idx = 0;
            globalThis.XMLHttpRequest = class MockXHR {
                open() {}
                setRequestHeader() {}
                send() {
                    const next = responses[idx++];
                    if (!next) return;
                    if (next.networkError) {
                        this.onerror?.();
                        return;
                    }
                    this.readyState = 3;
                    this.onreadystatechange?.();
                    this.readyState = 4;
                    this.status = next.status;
                    this.responseText = next.responseText ?? '';
                    this.onreadystatechange?.();
                }
            };
        };

        const alertSpy = vi.fn();
        window.Xrm = {
            Utility: {
                getGlobalContext: () => ({
                    getVersion: () => '9.2.24011.1',
                    getClientUrl: () => 'https://org.crm.dynamics.com',
                }),
                showProgressIndicator: vi.fn(),
                closeProgressIndicator: vi.fn(),
            },
            Navigation: { openAlertDialog: alertSpy },
        };

        // 3. Save 200 + Publish 200
        installXHR([
            { status: 200, responseText: JSON.stringify({ output: JSON.stringify({ form_id: '{111}' }) }) },
            { status: 200, responseText: '' },
        ]);
        await editor.runCommand('command_save_publish');

        // 4. Save 200 + Publish 500
        installXHR([
            { status: 200, responseText: JSON.stringify({ output: JSON.stringify({ form_id: '{111}' }) }) },
            { status: 500, responseText: JSON.stringify({ error: { message: 'Publish failed' } }) },
        ]);
        await editor.runCommand('command_save_publish');
        expect(alertSpy).toHaveBeenCalledWith(expect.objectContaining({ text: 'Publish failed' }), expect.any(Object));

        // 5. Save 200 + Publish network error
        installXHR([
            { status: 200, responseText: JSON.stringify({ output: JSON.stringify({ form_id: '{111}' }) }) },
            { networkError: true },
        ]);
        await editor.runCommand('command_save_publish');

        // 6. Save 204 with empty responseText
        installXHR([{ status: 204, responseText: '' }]);
        await editor.runCommand('command_save_publish');

        // 7. Save 200 with malformed JSON
        installXHR([{ status: 200, responseText: 'not-json' }]);
        await editor.runCommand('command_save_publish');

        // 8. Save 500 error
        installXHR([{ status: 500, responseText: '' }]);
        await editor.runCommand('command_save_publish');

        // 9. Save network error
        installXHR([{ networkError: true }]);
        await editor.runCommand('command_save_publish');

        editor.stopCommand('command_save_publish');
        vi.useRealTimers();
    });

    it('full 20-tab Demo -> GetFormXml -> loadForm round-trip covers demo.js and open.js', async () => {
        const editor = createMockEditor({ runInit: true });
        loadPanels(editor);
        loadCommands(editor);

        // Run command_demo (offline confirms automatically)
        await editor.runCommand('command_demo');
        editor.stopCommand('command_demo');

        const tabs = editor.getWrapper().find('.DDBTab');
        expect(tabs).toHaveLength(20);

        // Generate FormXML from all 20 tabs & all controls
        const formxml = Helper.GetFormXml(editor);
        expect(formxml).toContain('<form>');
        expect(formxml).toContain('<tabs>');
        expect(formxml).toContain('<controlDescriptions>');
        expect(formxml).not.toContain('Rowundefined');

        // Now round-trip through loadForm into a fresh editor!
        const editor2 = createMockEditor();
        loadPanels(editor2);
        loadCommands(editor2);

        await loadForm(editor2, {
            formxml,
            languagecode: 1033,
            logicalname: 'pl_dataversedialogbuilder_demo',
            description: 'Demo Dialog',
            fulldescription: 'Full Demo Description',
        });

        expect(editor2.getWrapper().find('.DDBTab')).toHaveLength(20);
        expect(editor2.getWrapper().find('.DDBControlTextBox').length).toBeGreaterThan(0);
        expect(editor2.getWrapper().find('.DDBControlLookup').length).toBeGreaterThan(0);
        expect(editor2.getWrapper().find('.DDBControlOptionSet').length).toBeGreaterThan(0);
        expect(editor2.getWrapper().find('.DDBControlTwoOptions').length).toBeGreaterThan(0);
    });

    it('command_open online/offline/error + open.js remaining mappers & edge controls', async () => {
        vi.useFakeTimers();
        const editor = createMockEditor();
        loadPanels(editor);
        loadCommands(editor);

        // Mapper default branches
        expect(getTextBoxType(GUID.SLT_URL, '')).toBe('URL');
        expect(getTextBoxType(GUID.SLT_TICKER_SYMBOL, '')).toBe('Ticker Symbol');
        expect(getTextBoxType('unknown', '')).toBe('');
        expect(getNumberType(GUID.NUMBER_DECIMAL_NUMBER)).toBe('DecimalNumber');
        expect(getNumberType(GUID.NUMBER_FLOATING_POINT_NUMBER)).toBe('FloatingPointNumber');
        expect(getNumberType(GUID.NUMBER_WHOLE_NUMBER)).toBe('WholeNumber');
        expect(getNumberType('unknown')).toBe('');
        expect(getDropdownType(GUID.DROPDOWN_DURATION)).toBe('Duration');
        expect(getDropdownType(GUID.DROPDOWN_LANGUAGE)).toBe('Language');
        expect(getDropdownType('unknown')).toBe('');
        expect(getOptionSetType(GUID.OPTIONSET_OPTIONSET)).toBe('OptionSet');
        expect(getOptionSetType('unknown')).toBe('');
        expect(getTwoOptionsType(GUID.TWOOPTIONS_DROPDOWN, '')).toBe('Dropdown');
        expect(getTwoOptionsType('unknown', '')).toBe('');

        // Offline command_open returns early
        await editor.runCommand('command_open');
        vi.advanceTimersByTime(5);

        // Online command_open with Ok + spacer/hidden/unknown/local-optionset/footer XML
        const extraXml = `<form>
            <header id="{11111111-1111-1111-1111-111111111111}">
                <rows><row><cell id="{22222222-2222-2222-2222-222222222222}"><labels><label description="Title" languagecode="1033"/></labels><control id="pl_lbl" classid="{39354E4A-5015-4D74-8031-EA9EB73A1322}" isunbound="true"/></cell></row></rows>
            </header>
            <tabs><tab id="{33333333-3333-3333-3333-333333333333}" name="tab1" visible="true">
                <labels><label description="Tab 1" languagecode="1033"/></labels>
                <columns><column width="100%"><sections>
                    <section id="{44444444-4444-4444-4444-444444444444}" name="sec1" visible="true" columns="1">
                        <labels><label description="Sec 1" languagecode="1033"/></labels>
                        <rows>
                            <row><cell id="{A1}" visible="true"><labels><label description="" languagecode="1033"/></labels></cell></row>
                            <row><cell id="{A2}" visible="false"><labels><label description="H" languagecode="1033"/></labels><control id="pl_hid" classid="{88888888-8888-8888-8888-888888888888}" uniqueid="{U1}" isunbound="true"/></cell></row>
                            <row><cell id="{A3}" visible="true"><labels><label description="Unk" languagecode="1033"/></labels><control id="pl_unk" classid="{99999999-9999-9999-9999-999999999999}" uniqueid="{U2}" isunbound="true"/></cell></row>
                            <row><cell id="{A4}" visible="true"><labels><label description="UnkCustom" languagecode="1033"/></labels><control id="pl_unk2" classid="${GUID.PLACE_HOLDER_CONTROL}" uniqueid="{U3}" isunbound="true"/></cell></row>
                            <row><cell id="{A4b}" visible="true"><labels><label description="UnkPlaceholder" languagecode="1033"/></labels><control id="pl_unk3" classid="${GUID.PLACE_HOLDER_CONTROL}" uniqueid="{U3B}" isunbound="true"/></cell></row>
                            <row><cell id="{A5}" visible="true"><labels><label description="LocalOS" languagecode="1033"/></labels><control id="pl_los" classid="${GUID.OPTIONSET_OPTIONSET}" uniqueid="{U4}" isunbound="true"><parameters><OptionSetName>account_industrycode</OptionSetName><DefaultValue>1</DefaultValue></parameters></control></cell></row>
                            <row><cell id="{A6}" visible="true"><labels><label description="DateTime" languagecode="1033"/></labels><control id="pl_dt" classid="${GUID.DATETIME}" uniqueid="{U5}" isunbound="true"><parameters><Format>DateAndTime</Format></parameters></control></cell></row>
                            <row><cell id="{A7}" visible="true"><labels><label description="MultiLookup" languagecode="1033"/></labels><control id="pl_lk" classid="${GUID.LOOKUP}" uniqueid="{U6}" isunbound="true"><parameters><TargetEntities><TargetEntity><DefaultViewId>{V1}</DefaultViewId><EntityLogicalName>account</EntityLogicalName></TargetEntity><TargetEntity><DefaultViewId>{V2}</DefaultViewId><EntityLogicalName>contact</EntityLogicalName></TargetEntity></TargetEntities></parameters></control></cell></row>
                        </rows>
                    </section>
                </sections></column></columns>
            </tab></tabs>
            <footer id="{55555555-5555-5555-5555-555555555555}">
                <rows><row><cell id="{66666666-6666-6666-6666-666666666666}"><labels><label description="OK" languagecode="1033"/></labels><control id="pl_ok" classid="{00AD73DA-BD4D-49C6-88A8-2F4F4CAD4A20}" isunbound="true"/></cell></row></rows>
            </footer>
            <controlDescriptions>
                <controlDescription forControl="{U3}"><customControl name="Some.Unknown.Control" formFactor="0"/></controlDescription>
            </controlDescriptions>
        </form>`;

        window.Xrm = {
            Navigation: {
                openDialog: vi.fn().mockResolvedValue({
                    parameters: { pl_output: JSON.stringify({ ClickButton: 'Ok', FormId: '{F1}' }) },
                }),
                openAlertDialog: vi.fn(),
            },
            Utility: {
                showProgressIndicator: vi.fn(),
                closeProgressIndicator: vi.fn(),
            },
            WebApi: {
                online: {
                    execute: vi.fn().mockImplementation(async (req) => {
                        if (req.f === 'GetForm') {
                            return { ok: true, json: async () => ({ output: JSON.stringify({ formxml: extraXml, languagecode: 1033, logicalname: 'pl_extra', description: 'D', fulldescription: 'FD' }) }) };
                        }
                        if (req.f === 'IsGlobalOptionSet') {
                            return { ok: true, json: async () => ({ output: JSON.stringify({ is_global: false }) }) };
                        }
                        if (req.f === 'ParseLocalOptionSet') {
                            return { ok: true, json: async () => ({ output: JSON.stringify({ entity_logical_name: 'account', option_set_name: 'industrycode' }) }) };
                        }
                        return { ok: true, json: async () => ({ output: JSON.stringify({}) }) };
                    }),
                },
            },
        };

        await editor.runCommand('command_open');
        expect(window.Xrm.Navigation.openAlertDialog).not.toHaveBeenCalled();
        expect(editor.getWrapper().find('.DDBControlUnknown')).toHaveLength(3);
        expect(editor.getWrapper().find('.DDBControlCustomPcf')).toHaveLength(1);
        expect(editor.getWrapper().find('.DDBControlOptionSet')).toHaveLength(1);
        expect(editor.getWrapper().find('.DDBControlLookup')).toHaveLength(1);
        expect(editor.getWrapper().find('.DDBFooter')).toHaveLength(1);

        // Error path in command_open
        window.Xrm.Navigation.openDialog = vi.fn().mockRejectedValue(new Error('Open failed'));
        await editor.runCommand('command_open');
        expect(window.Xrm.Navigation.openAlertDialog).toHaveBeenCalled();

        editor.stopCommand('command_open');
        vi.useRealTimers();
    });
});
