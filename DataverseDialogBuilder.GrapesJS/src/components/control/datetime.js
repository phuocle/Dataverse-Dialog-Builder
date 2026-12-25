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
    type: 'ControlDateTimeComponent',
    className: 'DDBControlDateTime',
    name: 'DateTime',
    supportPcf: true,
    traits: [
        ...baseControlTraits('DateTime'),
        labelTrait(),
        {
            type: 'select',
            name: 'datetimetype',
            label: 'DateTime Type (*)',
            options: [
                { id: 'Date', name: 'Date' },
                { id: 'DateAndTime', name: 'DateAndTime' },
                { id: 'Time', name: 'Time' },
            ],
        },
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'datetimetype', 'required', 'disabled', 'visible'],
    changeHandlerName: 'changedDateTime',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.DATETIME,
        controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
        parameters: `<Format>${attr.datetimetype === 'Date' ? 'Date' : 'DateAndTime'}</Format>`,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()),
        controlText: (attr) => attr.datetimetype?.toUpperCase() ?? '???',
        showFlags: true,
    },
});
