import Helper from '../../helper';
import * as GUID from '../../guid';
import {
    baseControlTraits,
    labelTrait,
    paramSelectTrait,
    visibleTrait,
    buildControlRowXml,
    createControlComponent,
} from './baseControl';

export default (editor) => createControlComponent(editor, {
    type: 'ControlUploadComponent',
    className: 'DDBControlUpload',
    name: 'Upload',
    traits: [
        ...baseControlTraits('Upload'),
        labelTrait(),
        paramSelectTrait('para_attachment_file_name', 'Parameter Attachment File Name (SafeString) (*)'),
        paramSelectTrait('para_uploaded_file_size', 'Parameter Uploaded File Size (Integer) (*)'),
        visibleTrait(),
    ],
    watchAttrs: ['logicalname', 'label', 'visible', 'para_attachment_file_name', 'para_uploaded_file_size'],
    changeHandlerName: 'changedUpload',
    toFormXml: (attr) => buildControlRowXml(editor, attr, {
        classid: GUID.PLACE_HOLDER_CONTROL,
        controlAttrs: `disabled='false'`,
        parameters: '<MaxLength>8388608</MaxLength><Format>SingleLineOfText</Format>',
    }),
    render: {
        isError: (attr) => Helper.isEmpty(attr.logicalname?.toLowerCase()) || Helper.isEmpty(attr.para_attachment_file_name) || Helper.isEmpty(attr.para_uploaded_file_size),
        controlText: 'UPLOAD',
    },
});
