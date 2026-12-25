import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    standardFlagTraits,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

const CLASS_IDS = {
    Text: GUID.SLT_TEXT,
    Email: GUID.SLT_EMAIL,
    URL: GUID.SLT_URL,
    'Ticker Symbol': GUID.SLT_TICKER_SYMBOL,
    Phone: GUID.SLT_TEXT,
};

export default (editor) => createControlComponent(editor, {
    type: 'ControlTextBoxComponent',
    className: 'DDBControlTextBox',
    name: 'TextBox',
    supportPcf: true,
    traits: [
        ...baseControlTraits('TextBox'),
        labelTrait(),
        {
            type: 'select',
            name: 'textboxtype',
            label: 'TextBox Type (*)',
            options: [
                { id: 'Text', name: 'Text' },
                { id: 'Email', name: 'Email' },
                { id: 'URL', name: 'URL' },
                { id: 'Ticker Symbol', name: 'Ticker Symbol' },
                { id: 'Phone', name: 'Phone' },
            ],
        },
        { type: 'number', name: 'maxlength', label: 'Max Length (*)' },
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'textboxtype', 'maxlength', 'required', 'disabled', 'visible'],
    changeHandlerName: 'changedTextBox',
    methods: {
        getClassId() {
            return CLASS_IDS[this.getAttributes().textboxtype] || '???';
        },
    },
    toFormXml(attr, model) {
        const typeText = (attr.textboxtype === 'Text' || attr.textboxtype === 'Phone') ? '<Format>SingleLineOfText</Format>' : '';
        return buildControlRowXml(editor, attr, {
            classid: model.getClassId(),
            controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
            parameters: `<MaxLength>${attr.maxlength}</MaxLength>${typeText}`,
        });
    },
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.maxlength),
        controlText: (attr) => `${attr.textboxtype?.toUpperCase() ?? '???'} (${attr.maxlength ?? '???'})`,
        showFlags: true,
    },
});
