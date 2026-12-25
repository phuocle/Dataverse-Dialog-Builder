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
    Language: GUID.DROPDOWN_LANGUAGE,
    TimeZone: GUID.DROPDOWN_TIMEZONE,
    Duration: GUID.DROPDOWN_DURATION,
};

export default (editor) => createControlComponent(editor, {
    type: 'ControlDropDownComponent',
    className: 'DDBControlDropDown',
    name: 'DropDown',
    supportPcf: true,
    traits: [
        ...baseControlTraits('DropDown'),
        labelTrait(),
        {
            type: 'select',
            name: 'dropdowntype',
            label: 'Dropdown Type (*)',
            options: [
                { id: 'Language', name: 'Language' },
                { id: 'TimeZone', name: 'Time Zone' },
                { id: 'Duration', name: 'Duration' },
            ],
        },
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'dropdowntype', 'required', 'disabled', 'visible'],
    changeHandlerName: 'changedDropDown',
    methods: {
        getClassId() {
            return CLASS_IDS[this.getAttributes().dropdowntype] || '???';
        },
    },
    toFormXml: (attr, model) => buildControlRowXml(editor, attr, {
        classid: model.getClassId(),
        controlAttrs: `isrequired='${Helper.toTrueFalse(attr.required)}' disabled='${Helper.toTrueFalse(attr.disabled)}'`,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()),
        controlText: (attr) => attr.dropdowntype?.toUpperCase() ?? '???',
        showFlags: true,
    },
});
