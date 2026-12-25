import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    rowsTrait,
    hiddenTrait,
    buttonTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlCustomPcfComponent',
    className: 'DDBControlCustomPcf',
    name: 'Custom PCF',
    traits: [
        ...baseControlTraits('Custom PCF'),
        labelTrait(),
        rowsTrait('5'),
        hiddenTrait('pcf_name'),
        hiddenTrait('pcf_config'),
        buttonTrait('button_pcf', 'PCF Control (*)', 'Select PCF Control', 'trait_button_configure_pcf'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'label', 'rows', 'pcf_name', 'pcf_config', 'visible'],
    changeHandlerName: 'changedCustomPcf',
    callOnInit: true,
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        rowspan: Helper.toNumberWithDefault(attr.rows, 1),
        controlAttrs: `isrequired='false' disabled='false'`,
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.pcf_name) || Helper.isEmpty(attr.rows),
        controlText: (attr) => `CUSTOM PCF: ${attr.pcf_name || '???'} (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
