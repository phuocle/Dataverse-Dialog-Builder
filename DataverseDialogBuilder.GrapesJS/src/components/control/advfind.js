import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    paramSelectTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlAdvFindComponent',
    className: 'DDBControlAdvFind',
    name: 'Advanced Find',
    traits: [
        ...baseControlTraits('Advanced Find'),
        paramSelectTrait('para_entitylogicalname', 'Parameter Entity Logical Name (SafeString) (*)'),
        paramSelectTrait('para_fetchxml', 'Parameter FetchXml (SafeString) (*)'),
        paramSelectTrait('para_isvalid', 'Parameter Is Valid (Boolean) (*)'),
        paramSelectTrait('para_validationerrormessage', 'Parameter Validation Error Message (SafeString) (*)'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'visible', 'para_fetchxml', 'para_entitylogicalname', 'para_validationerrormessage', 'para_isvalid'],
    changeHandlerName: 'changedAdvFind',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        label: '',
        controlAttrs: `disabled='false'`,
        parameters: '<MaxLength>8388608</MaxLength><Format>SingleLineOfText</Format>',
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_fetchxml) || Helper.isEmpty(attr.para_entitylogicalname) || Helper.isEmpty(attr.para_validationerrormessage) || Helper.isEmpty(attr.para_isvalid),
        fixedLabel: 'ADVANCED FIND',
        controlText: 'ADVANCED FIND',
    },
});
