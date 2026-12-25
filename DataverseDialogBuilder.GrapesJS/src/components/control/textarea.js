import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    rowsTrait,
    standardFlagTraits,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlTextAreaComponent',
    className: 'DDBControlTextArea',
    name: 'TextArea',
    supportPcf: true,
    traits: [
        ...baseControlTraits('TextArea'),
        labelTrait(),
        { type: 'number', name: 'maxlength', label: 'Max Length (*)' },
        rowsTrait('5'),
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'required', 'disabled', 'maxlength', 'visible', 'rows'],
    changeHandlerName: 'changedTextArea',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.SLT_TEXT_AREA,
        rowspan: attr.rows,
        controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
        parameters: `<MaxLength>${attr.maxlength}</MaxLength><Format>TextArea</Format>`,
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.maxlength) || Helper.isEmpty(attr.rows),
        controlText: (attr) => `TEXTAREA (${attr.rows ?? ''} rows)`,
        showFlags: true,
        useRowsClass: true,
    },
});
