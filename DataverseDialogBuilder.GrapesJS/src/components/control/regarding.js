import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    standardFlagTraits,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlRegardingComponent',
    className: 'DDBControlRegarding',
    name: 'Regarding',
    traits: [...baseControlTraits('Regarding'), labelTrait(), ...standardFlagTraits()],
    watchAttrs: ['logicalname', 'label', 'required', 'disabled', 'visible'],
    changeHandlerName: 'changedRegarding',
    callOnInit: true,
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.REGARDING,
        controlAttrs: `disabled='${Helper.toTrueFalse(attr.disabled)}' isrequired='${Helper.toTrueFalse(attr.required)}'`,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()),
        controlText: 'REGARDING',
        showFlags: true,
    },
});
