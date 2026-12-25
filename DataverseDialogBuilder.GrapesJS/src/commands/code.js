import Helper from '../helper';
import xmlFormat from 'xml-formatter';

function formatCodeSafe(code) {
    try {
        return xmlFormat(code, { collapseContent: true });
    } catch {
        return code;
    }
}

export default function registerCodeCommand(editor) {
    function getCodeContainer() {
        const containerEl = document.createElement('div');
        containerEl.style.display = 'flex';
        containerEl.style.justifyContent = 'space-between';
        return containerEl;
    }

    function createCodeEditor(label, code) {
        const formatted = formatCodeSafe(code);
        const el = document.createElement('div');
        const elLabel = document.createElement('div');
        const txtarea = document.createElement('textarea');
        txtarea.style.width = '100%';
        txtarea.style.height = '450px';
        txtarea.style.resize = 'none';
        txtarea.style.whiteSpace = 'nowrap';
        txtarea.style.overflowX = 'scroll';
        txtarea.style.overflowY = 'scroll';
        txtarea.style.textWrap = 'nowrap';
        txtarea.spellcheck = false;
        txtarea.value = formatted;
        elLabel.textContent = label;
        el.style.flex = '1 0 auto';
        el.style.padding = '5px';
        el.style.maxWidth = '50%';
        el.style.boxSizing = 'border-box';
        el.appendChild(elLabel);
        el.appendChild(txtarea);
        return { el };
    }

    editor.Commands.add('command_code', {
        run(ed, sender) {
            const container = getCodeContainer();
            const formhtml = ed.getHtml();
            const formxml = Helper.GetFormXml(ed);
            const codeHTML = createCodeEditor('HTML', formhtml);
            container.appendChild(codeHTML.el);
            const codeXML = createCodeEditor('XML', formxml);
            container.appendChild(codeXML.el);
            ed.Modal
                .open({
                    title: 'CODE',
                    content: container,
                })
                .onceClose(() => {
                    sender?.set?.('active', false);
                    ed.stopCommand('command_code');
                });
        },
        stop(ed) {
            ed.Modal.close();
        },
    });
}

export { formatCodeSafe };
