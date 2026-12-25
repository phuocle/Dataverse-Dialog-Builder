import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';
import * as GUID from '../../guid';

export default (editor, options) => {
    return {
        type: 'ControlRichTextBoxComponent',
        methods: {
            isComponent: (el) => {
                if (el && el.classList && el.classList.contains('DDBControlRichTextBox')) {
                    return { type: 'ControlRichTextBoxComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'RichTextBox',
                    classes: ['DDBControlRichTextBox'],
                    copyable: true,
                    badgable: false,
                    hoverable: false,
                    draggable: '.DDBSection',
                    droppable: false,
                    traits: [
                        {
                            type: 'text-readonly',
                            name: 'id',
                            label: 'Id',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'uniqueid',
                            label: 'UniqueId',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'type',
                            label: 'Type',
                            value: 'RichTextBox'
                        },
                        {
                            type: 'text',
                            name: 'logicalname',
                            label: 'Logical Name (*)',
                            attributes: {
                                id: "DDBLowercase"
                            }
                        },
                        {
                            type: 'text-readonly',
                            name: 'lib',
                            label: 'Configuration File',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            text: 'Select Library Name',
                            full: true,
                            label: 'Configuration File',
                            name: 'button_lib',
                            command: 'trait_button_select_library'
                        },
                        {
                            type: 'number',
                            name: 'rows',
                            label: 'Rows (*)',
                            default: '5'
                        },
                        {
                            type: 'checkbox',
                            name: 'visible',
                            label: 'Visible',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        }
                    ],
                },
                init() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (Helper.isEmpty(attr.id)) {
                        model.addAttributes({
                            id: uuidv4().toUpperCase(),
                            uniqueid: uuidv4().toUpperCase()
                        });
                    }
                    model.listenTo(model, 'change:attributes:logicalname', model.changedRichTextBox);
                    model.listenTo(model, 'change:attributes:lib', model.changedRichTextBox);
                    model.listenTo(model, 'change:attributes:visible', model.changedRichTextBox);
                    model.listenTo(model, 'change:attributes:rows', model.changedRichTextBox);
                    model.changedRichTextBox();
                },
                changedRichTextBox() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (!Helper.isEmpty(attr.lib)) {
                        const trait = model.getTrait('button_lib');
                        if (trait?.attributes) trait.attributes.text = attr.lib;
                    }
                    model?.view?.render();
                },
                toFormXml() {
                    const model = this;
                    const attr = model.getAttributes();
                    let rowsAdded = '';
                    if (Number(attr.rows) > 1) {
                        for (let i = 1; i < Number(attr.rows); i += 1) {
                            rowsAdded += `<row />`;
                        }
                    }
                    return `
<row>
    <cell id='{${Helper.toGuidWithDefaultNewGuid(attr.id)}}' visible='${Helper.toTrueFalse(attr.visible)}' rowspan='${Helper.toNumberWithDefault(attr.rows, 1)}'>
        <labels>
            <label description='' languagecode='${Helper.getLanguageCode(editor)}' />
        </labels>
        <control uniqueid='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' id='${Helper.escapeXml(Helper.toString(attr.logicalname))}' classid='${GUID.PLACE_HOLDER_CONTROL}' isrequired='false' disabled='false' isunbound='true' />
    </cell>
</row>
${rowsAdded}
`;
                },
            },
            view: {
                onRender({ model }) {
                    const attr = model.getAttributes();
                    const errorClass = Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.rows) ? 'BackgroundRed' : '';
                    const visibleClass = attr.visible !== '1' ? 'Visibled' : '';
                    const rowsClass = Helper.getRowsClass(attr.rows);
                    model.onAll((comp) => {
                        const compEl = comp.view?.el;
                        if (!compEl) return;
                        if (compEl.classList.contains('DDBControlLabel')) {
                            comp.setClass(`DDBControlLabel ${errorClass} ${visibleClass}`);
                            compEl.innerHTML = `RICH TEXT BOX ${Helper.ShowHideLogicalName(editor, attr.logicalname)}`;
                        }
                        if (compEl.classList.contains('DDBControlControl')) {
                            comp.setClass(`DDBControlControl ${rowsClass}`);
                            compEl.textContent = `RICH TEXT BOX (${attr.rows ?? ''} rows)`;
                        }
                    });
                    return this;
                }
            }
        }
    };
};
