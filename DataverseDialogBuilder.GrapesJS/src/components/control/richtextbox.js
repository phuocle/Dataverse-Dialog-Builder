import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    hiddenTrait,
    buttonTrait,
    rowsTrait,
    visibleTrait,
    setTraitText,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlRichTextBoxComponent',
    className: 'DDBControlRichTextBox',
    name: 'RichTextBox',
    traits: [
        ...baseControlTraits('RichTextBox'),
        hiddenTrait('lib'),
        buttonTrait('button_lib', 'Configuration File', 'Select Library Name', 'trait_button_select_library'),
        rowsTrait('5'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'lib', 'visible', 'rows'],
    changeHandlerName: 'changedRichTextBox',
    callOnInit: true,
    methods: {
        changedRichTextBox() {
            const attr = this.getAttributes();
            if (!Helper.isEmpty(attr.lib)) {
                setTraitText(this, 'button_lib', attr.lib);
            }
            this?.view?.render();
        },
    },
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        label: '',
        rowspan: Helper.toNumberWithDefault(attr.rows, 1),
        controlAttrs: `isrequired='false' disabled='false'`,
        addExtraRows: true,
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.rows),
        fixedLabel: 'RICH TEXT BOX',
        controlText: (attr) => `RICH TEXT BOX (${attr.rows ?? ''} rows)`,
        useRowsClass: true,
    },
});
