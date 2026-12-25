import { v4 as uuidv4 } from 'uuid';
import Helper from '../../helper';
import * as Const from '../../const';

export default (editor, options) => {
    return {
        type: 'EventComponent',
        methods: {
            isComponent: (el) => {
                if (el && el.classList && el.classList.contains('DDBEvent')) {
                    return { type: 'EventComponent' };
                }
                return false;
            },
            model: {
                defaults: {
                    name: 'Event',
                    classes: ['DDBEvent'],
                    copyable: true,
                    badgable: false,
                    hoverable: false,
                    draggable: '.DDBMetadata',
                    droppable: false,
                    traits: [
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
                            value: 'Event'
                        },
                        {
                            type: 'select',
                            name: 'eventtype',
                            label: 'Event Type (*)',
                            options: [
                                { id: 'onload', name: 'OnLoad' },
                                { id: 'onclick', name: 'OnClick' }
                            ],
                        },
                        {
                            type: 'text-readonly',
                            name: 'lib',
                            label: 'Library Name (*)',
                            attributes: {
                                style: Const.DisplayNone
                            }
                        },
                        {
                            type: 'button',
                            text: 'Select Library Name',
                            full: true,
                            label: 'Library Name (*)',
                            name: 'button_lib',
                            command: 'trait_button_select_library'
                        },
                        {
                            type: 'text',
                            name: 'func',
                            label: 'Function Name (*)',
                        },
                        {
                            type: 'checkbox',
                            name: 'context',
                            label: 'Execution Context',
                            valueTrue: '1',
                            valueFalse: '0',
                            default: '1'
                        },
                        {
                            type: 'text',
                            name: 'parameters',
                            label: 'Parameters',
                        }
                    ],
                },
                init() {
                    const model = this;
                    const attr = model.getAttributes();
                    if (Helper.isEmpty(attr.uniqueid)) {
                        model.addAttributes({
                            uniqueid: uuidv4().toUpperCase(),
                        });
                    }
                    model.listenTo(model, 'change:attributes:func', model.changedEvent);
                    model.listenTo(model, 'change:attributes:lib', model.changedEvent);
                    model.listenTo(model, 'change:attributes:context', model.changedEvent);
                    model.listenTo(model, 'change:attributes:parameters', model.changedEvent);
                    model.listenTo(model, 'change:attributes:eventtype', model.changedEvent);
                    model.changedEvent();
                },
                changedEvent(el) {
                    const model = this;
                    const attr = model.getAttributes();
                    if (!Helper.isEmpty(attr.lib)) {
                        model.getTrait('button_lib').attributes.text = attr.lib;
                    }
                    model?.view?.render();
                },
                getForControl(model) {
                    const attr = model.getAttributes();
                    if (attr.eventtype === 'onclick') {
                        const btn = editor
                            .getWrapper()
                            ?.find('.DDBButton')
                            ?.find((comp) => comp.getAttributes().eventid === attr.uniqueid);
                        if (btn) {
                            return ` attribute="${Helper.escapeXml(Helper.toString(btn.getAttributes().logicalname))}"`;
                        }
                    }
                    return '';
                },
                toFormXml() {
                    const attr = this.getAttributes();
                    return `
<event name='${Helper.escapeXml(Helper.toString(attr.eventtype))}' application='false' active='false'${this.getForControl(this)}>
    <Handlers>
        <Handler functionName='${Helper.escapeXml(Helper.toString(attr.func))}' libraryName='$webresource:${Helper.escapeXml(Helper.toString(attr.lib))}' handlerUniqueId='{${Helper.toGuidWithDefaultNewGuid(attr.uniqueid)}}' enabled='true' parameters='${Helper.escapeXml(Helper.UndefinedToEmpty(attr.parameters))}' passExecutionContext='${Helper.toTrueFalse(attr.context)}' />
    </Handlers>
</event>
`;
                },
            },
            view: {
                onRender({ el, model }) {
                    const attr = model.getAttributes();
                    const errorClass = Helper.isEmpty(attr.lib) || Helper.isEmpty(attr.func) ? 'BackgroundRed' : '';
                    const parametersText = !Helper.isEmpty(attr.parameters) ? `, ${attr.parameters}` : '';
                    const contextText = Helper.isTrue(attr.context) ? `(executionContext${parametersText})` : `(${parametersText.length > 0 ? parametersText.substring(2) : ''})`;
                    model.setClass(`DDBEvent ${errorClass}`);
                    el.innerHTML = `<span class='Bold'>Event ${Helper.escapeHtml(attr.eventtype ?? '')}:</span> [${Helper.escapeHtml(attr.lib ?? '')}] ${Helper.escapeHtml(attr.func ?? '')} ${Helper.escapeHtml(contextText)}`;
                },
            },
        },
    };
};
