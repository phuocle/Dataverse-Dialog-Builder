import { describe, it, expect, vi } from 'vitest';
import sectionFactory from '../src/components/container/section';
import richtextboxFactory from '../src/components/control/richtextbox';
import twooptionsFactory from '../src/components/control/twooptions';
import iframeFactory from '../src/components/control/iframe';
import subgridFactory from '../src/components/control/subgrid';
import chartFactory from '../src/components/control/chart';
import lookupFactory from '../src/components/control/lookup';
import unknownFactory from '../src/components/control/unknown';
import eventFactory from '../src/components/metadata/event';
import loadTraits from '../src/traits';
import { buildRowsAdded, getViewIdsXml, getViewIdXml, resolveViewNames } from '../src/components/control/baseControl';
import * as Crm from '../src/crm';

function makeMockEditor(languagecode = '1033') {
    return {
        getWrapper: () => ({
            find: (sel) => {
                if (sel === '.DDBMetadata') {
                    return [{ getAttributes: () => ({ languagecode }) }];
                }
                return [];
            },
        }),
        Panels: {
            getButton: () => ({ get: () => false }),
        },
        getConfig: () => ({ pStylePrefix: 'gjs-' }),
    };
}

describe('Components & BaseControl unit tests', () => {
    it('baseControl helpers handle rows, viewids, and resolveViewNames with semicolon join', async () => {
        expect(buildRowsAdded(1)).toBe('');
        expect(buildRowsAdded(3)).toBe('<row /><row />');
        expect(buildRowsAdded(undefined)).toBe('');

        expect(getViewIdXml(undefined)).toBe('<ViewId></ViewId>');
        expect(getViewIdXml('{AAA},{BBB}')).toBe('<ViewId>{AAA}</ViewId>');
        expect(getViewIdsXml('{AAA}')).toBe('');
        expect(getViewIdsXml('{AAA},{BBB}')).toBe('<ViewIds>{AAA},{BBB}</ViewIds>');

        const spy = vi.spyOn(Crm, 'GetViewName').mockImplementation(async (_e, id) => `View_${id}`);
        const names = await resolveViewNames('account', '1,2');
        expect(names).toBe('View_1;View_2');
        spy.mockRestore();
    });

    it('RichTextBox defaults.classes matches isComponent and section droppable', () => {
        const editor = makeMockEditor();
        const rtb = richtextboxFactory(editor, {});
        const section = sectionFactory(editor, {});

        expect(rtb.methods.model.defaults.classes).toContain('DDBControlRichTextBox');
        expect(section.methods.model.defaults.droppable).toContain('.DDBControlRichTextBox');

        const el = document.createElement('div');
        el.classList.add('DDBControlRichTextBox');
        expect(rtb.methods.isComponent(el)).toEqual({ type: 'ControlRichTextBoxComponent' });
    });

    it('Iframe toFormXml escapes & in URLs and handles empty rows', () => {
        const editor = makeMockEditor();
        const iframe = iframeFactory(editor, {});
        const xml = iframe.methods.model.toFormXml.call({
            getAttributes: () => ({
                id: '11111111-1111-1111-1111-111111111111',
                uniqueid: '22222222-2222-2222-2222-222222222222',
                logicalname: 'pl_iframe',
                label: 'Report & Chart',
                url: 'https://example.com/view?a=1&b=2',
                rows: '2',
                visible: '1',
            }),
        });
        expect(xml).toContain('<Url>https://example.com/view?a=1&amp;b=2</Url>');
        expect(xml).toContain(`description='Report &amp; Chart'`);
        expect(xml).toContain('<row />');
    });

    it('Subgrid & Chart getViewId/getViewIds do not crash when viewids is undefined', () => {
        const editor = makeMockEditor();
        const subgrid = subgridFactory(editor, {});
        const chart = chartFactory(editor, {});
        const emptyModel = { getAttributes: () => ({}) };

        expect(subgrid.methods.model.getViewId(emptyModel)).toBe('<ViewId></ViewId>');
        expect(subgrid.methods.model.getViewIds(emptyModel)).toBe('');
        expect(chart.methods.model.getViewId(emptyModel)).toBe('<ViewId></ViewId>');
        expect(chart.methods.model.getViewIds(emptyModel)).toBe('');
    });

    it('Lookup toFormXml does not emit literal undefined for AvailableViewIds', () => {
        const editor = makeMockEditor();
        const lookup = lookupFactory(editor, {});
        const model = {
            getAttributes: () => ({
                id: '11111111-1111-1111-1111-111111111111',
                uniqueid: '22222222-2222-2222-2222-222222222222',
                logicalname: 'pl_lookup',
                label: 'Account',
                entitylogicalname01: 'account',
                visible: '1',
            }),
            getViewIds: lookup.methods.model.getViewIds,
        };
        const xml = lookup.methods.model.toFormXml.call(model);
        expect(xml).not.toContain('undefined');
        expect(xml).toContain('<AvailableViewIds></AvailableViewIds>');
    });

    it('TwoOptions flags missing optionsetname/default as error in onRender', () => {
        const editor = makeMockEditor();
        const twooptions = twooptionsFactory(editor, {});
        const labelEl = document.createElement('div');
        labelEl.classList.add('DDBControlLabel');
        const controlEl = document.createElement('div');
        controlEl.classList.add('DDBControlControl');

        const classes = {};
        const mockModel = {
            getAttributes: () => ({
                logicalname: 'pl_two',
                label: 'Confirm',
                twooptionstype: 'Checkbox',
                visible: '1',
                // missing optionsetname and default
            }),
            onAll: (cb) => {
                cb({
                    view: { el: labelEl },
                    setClass: (c) => { classes.label = c; },
                });
                cb({
                    view: { el: controlEl },
                    setClass: (c) => { classes.control = c; },
                });
            },
        };

        twooptions.methods.view.onRender({ model: mockModel });
        expect(classes.label).toContain('BackgroundRed');
    });

    it('Unknown component toFormXml returns empty string when row is undefined', () => {
        const editor = makeMockEditor();
        const unknown = unknownFactory(editor);
        const xml = unknown.methods.model.toFormXml.call({ getAttributes: () => ({}) });
        expect(xml).toBe('');
    });

    it('Event toFormXml escapes attributes and omits stray space when onclick has no matching button', () => {
        const editor = makeMockEditor();
        const ev = eventFactory(editor, {});
        const model = {
            getAttributes: () => ({
                uniqueid: '11111111-1111-1111-1111-111111111111',
                eventtype: 'onclick',
                func: 'MyNs.OnClick',
                lib: 'pl_/js/app.js',
                context: '1',
                parameters: '"a" & "b"',
            }),
            getForControl: ev.methods.model.getForControl,
        };
        const xml = ev.methods.model.toFormXml.call(model);
        expect(xml).toContain(`active='false'>`);
        expect(xml).toContain('&quot;a&quot; &amp; &quot;b&quot;');
    });

    it('traits.js applies valid CSSOM backgroundColor and color without trailing semicolons', () => {
        const registered = {};
        const mockEditor = {
            Traits: {
                addType: (name, def) => { registered[name] = def; },
            },
            getConfig: () => ({ pStylePrefix: 'gjs-' }),
        };
        loadTraits(mockEditor);
        const ctx = {
            model: { get: () => '', set: () => {} },
            getModelValue: () => 'hello',
        };
        const input = registered['text-readonly'].getInputEl.call(ctx);
        expect(input.readOnly).toBe(true);
        expect(input.style.backgroundColor).toBe('gray');
        expect(input.style.color).toBe('black');
    });
});
