import Helper from '../helper';

const PARAM_DEFAULTS = {
    SafeString: { js: "''", ts: 'string' },
    Boolean: { js: 'false', ts: 'boolean' },
    Integer: { js: '0', ts: 'number' },
    PositiveInteger: { js: '1', ts: 'number' },
    Long: { js: '0', ts: 'number' },
    UniqueId: { js: "'00000000-0000-0000-0000-000000000000'", ts: 'string' },
    DateTime: { js: 'new Date().toISOString()', ts: 'string' },
    EntityType: { js: "'account'", ts: 'string' },
    Object: { js: '{}', ts: 'Record<string, unknown>' },
};

function getParamSpec(paramType) {
    return PARAM_DEFAULTS[paramType] || { js: "''", ts: 'unknown' };
}

function escapeJsSingleQuote(value) {
    return String(value ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function extractDialogSnippetContext(editor) {
    const components = editor?.getComponents?.() || [];
    const metadataComp = components.find((c) => c.attributes?.type === 'MetadataComponent');
    const metadata = metadataComp?.getAttributes?.() || {};

    const parameters = [];
    if (metadataComp && typeof metadataComp.components === 'function') {
        metadataComp
            .components()
            .filter((comp) => comp.is?.('ParameterComponent'))
            .forEach((comp) => {
                const attr = comp.getAttributes?.() || {};
                const name = Helper.toString(attr.logicalname).trim();
                if (name) {
                    parameters.push({
                        name,
                        type: Helper.toString(attr.parametertype).trim() || 'SafeString',
                    });
                }
            });
    }

    const tabs = [];
    const wrapper = editor?.getWrapper?.();
    if (wrapper && typeof wrapper.find === 'function') {
        wrapper.find('.DDBTab').forEach((tab) => {
            const name = Helper.toString(tab.getAttributes?.()?.logicalname).trim();
            if (name) tabs.push(name);
        });
    }

    return {
        logicalname: Helper.toString(metadata.logicalname).trim() || 'new_dialog',
        description: Helper.toString(metadata.description).trim(),
        parameters,
        tabs,
    };
}

function buildOpenDialogSnippet(ctx, lang = 'js', options = {}) {
    const isTs = lang === 'ts';
    const position = Number(options.position) === 2 ? 2 : 1;
    const width = Number(options.width) > 0 ? Number(options.width) : 600;
    const height = Number(options.height) > 0 ? Number(options.height) : 450;
    const dialogName = escapeJsSingleQuote(ctx.logicalname || 'new_dialog');
    const lines = [];

    if (ctx.description) {
        lines.push(`// Dialog: ${ctx.description} (${ctx.logicalname})`);
    } else {
        lines.push(`// Dialog: ${ctx.logicalname}`);
    }

    if (isTs && ctx.parameters.length > 0) {
        lines.push('interface DialogParameters {');
        ctx.parameters.forEach((p) => {
            lines.push(`    ${p.name}: ${getParamSpec(p.type).ts};`);
        });
        lines.push('}');
        lines.push('');
    }

    const fnSig = isTs
        ? 'export async function openDialog(): Promise<void> {'
        : 'async function openDialog() {';
    lines.push(fnSig);
    lines.push(`    const dialogOptions = { position: ${position}, width: ${width}, height: ${height} }; // position: 1 = Center, 2 = Side`);

    if (ctx.parameters.length === 0) {
        lines.push(isTs
            ? '    const dialogParameters: Record<string, unknown> = {};'
            : '    const dialogParameters = {};');
    } else {
        lines.push(isTs
            ? '    const dialogParameters: DialogParameters = {'
            : '    const dialogParameters = {');
        ctx.parameters.forEach((p) => {
            lines.push(`        ${p.name}: ${getParamSpec(p.type).js}, // ${p.type}`);
        });
        lines.push('    };');
    }

    lines.push('');
    if (isTs) {
        lines.push(`    await (Xrm.Navigation as unknown as { openDialog: (name: string, options: object, params: object) => Promise<void> }).openDialog('${dialogName}', dialogOptions, dialogParameters);`);
    } else {
        lines.push(`    await Xrm.Navigation.openDialog('${dialogName}', dialogOptions, dialogParameters);`);
    }

    if (ctx.tabs.length > 1) {
        lines.push(`    // Multi-tab wizard tabs: ${ctx.tabs.join(', ')} (use formContext.ui.moveTo('<tabName>') inside dialog JS)`);
    }

    lines.push('}');
    return lines.join('\n');
}

async function copyToClipboard(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
    }
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    document.body.removeChild(tmp);
    return ok;
}

export default function registerSnippetCommand(editor) {
    editor.Commands.add('command_snippet', {
        run(ed, sender) {
            const ctx = extractDialogSnippetContext(ed);
            const state = { lang: 'js', position: 1, width: 600, height: 450 };

            const container = document.createElement('div');
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.gap = '10px';

            const toolbar = document.createElement('div');
            toolbar.style.display = 'flex';
            toolbar.style.flexWrap = 'wrap';
            toolbar.style.alignItems = 'center';
            toolbar.style.gap = '8px';

            const btnJs = document.createElement('button');
            btnJs.type = 'button';
            btnJs.textContent = 'JavaScript';
            btnJs.className = 'gjs-btn-prim';

            const btnTs = document.createElement('button');
            btnTs.type = 'button';
            btnTs.textContent = 'TypeScript';
            btnTs.className = 'gjs-btn-prim';
            btnTs.style.opacity = '0.6';

            const posSelect = document.createElement('select');
            posSelect.setAttribute('aria-label', 'Position');
            const optCenter = document.createElement('option');
            optCenter.value = '1';
            optCenter.textContent = 'Center (1)';
            const optSide = document.createElement('option');
            optSide.value = '2';
            optSide.textContent = 'Side (2)';
            posSelect.appendChild(optCenter);
            posSelect.appendChild(optSide);

            const widthInput = document.createElement('input');
            widthInput.type = 'number';
            widthInput.value = '600';
            widthInput.min = '100';
            widthInput.style.width = '75px';
            widthInput.setAttribute('aria-label', 'Width');

            const heightInput = document.createElement('input');
            heightInput.type = 'number';
            heightInput.value = '450';
            heightInput.min = '100';
            heightInput.style.width = '75px';
            heightInput.setAttribute('aria-label', 'Height');

            const btnCopy = document.createElement('button');
            btnCopy.type = 'button';
            btnCopy.textContent = 'Copy to Clipboard';
            btnCopy.className = 'gjs-btn-prim';
            btnCopy.style.marginLeft = 'auto';

            toolbar.appendChild(btnJs);
            toolbar.appendChild(btnTs);
            toolbar.appendChild(posSelect);
            toolbar.appendChild(widthInput);
            toolbar.appendChild(heightInput);
            toolbar.appendChild(btnCopy);

            const textarea = document.createElement('textarea');
            textarea.readOnly = true;
            textarea.spellcheck = false;
            textarea.style.width = '100%';
            textarea.style.height = '340px';
            textarea.style.fontFamily = 'monospace';
            textarea.style.resize = 'none';
            textarea.style.boxSizing = 'border-box';

            const refresh = () => {
                btnJs.style.opacity = state.lang === 'js' ? '1' : '0.6';
                btnTs.style.opacity = state.lang === 'ts' ? '1' : '0.6';
                textarea.value = buildOpenDialogSnippet(ctx, state.lang, state);
            };

            btnJs.addEventListener('click', () => {
                state.lang = 'js';
                refresh();
            });
            btnTs.addEventListener('click', () => {
                state.lang = 'ts';
                refresh();
            });
            posSelect.addEventListener('change', () => {
                state.position = Number(posSelect.value);
                refresh();
            });
            widthInput.addEventListener('input', () => {
                state.width = Number(widthInput.value);
                refresh();
            });
            heightInput.addEventListener('input', () => {
                state.height = Number(heightInput.value);
                refresh();
            });
            btnCopy.addEventListener('click', async () => {
                try {
                    await copyToClipboard(textarea.value);
                    btnCopy.textContent = 'Copied!';
                    setTimeout(() => { btnCopy.textContent = 'Copy to Clipboard'; }, 1500);
                } catch {
                    btnCopy.textContent = 'Copy failed';
                }
            });

            refresh();
            container.appendChild(toolbar);
            container.appendChild(textarea);

            ed.Modal
                .open({
                    title: 'OpenDialog Snippet (JS / TS)',
                    content: container,
                })
                .onceClose(() => {
                    sender?.set?.('active', false);
                    ed.stopCommand('command_snippet');
                });
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_snippet')?.set('active', false);
            ed.Modal.close();
        },
    });
}

export {
    getParamSpec,
    escapeJsSingleQuote,
    extractDialogSnippetContext,
    buildOpenDialogSnippet,
    copyToClipboard,
};
