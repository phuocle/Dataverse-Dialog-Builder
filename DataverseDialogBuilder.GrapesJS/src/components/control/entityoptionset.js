import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    paramSelectTrait,
    standardFlagTraits,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlEntityOptionSetComponent',
    className: 'DDBControlEntityOptionSet',
    name: 'Entity OptionSet',
    traits: [
        ...baseControlTraits('Entity OptionSet'),
        labelTrait(),
        paramSelectTrait('para_entitylogicalname', 'Parameter Entity Logical Name (SafeString) (*)'),
        ...standardFlagTraits(),
    ],
    watchAttrs: ['logicalname', 'label', 'required', 'disabled', 'visible', 'para_entitylogicalname'],
    changeHandlerName: 'changedEntityOptionSet',
    callOnInit: true,
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        controlAttrs: `disabled='${Helper.toTrueFalse(attr.disabled)}' isrequired='${Helper.toTrueFalse(attr.required)}'`,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_entitylogicalname),
        controlText: 'ENTITY OPTION SET',
        showFlags: true,
    },
});
