const controlContent = (cls) =>
    `<div class='${cls}'><div class='DDBControlLabel'></div><div class='DDBControlControl'></div></div>`;

const BLOCK_DEFINITIONS = [
    // 01. Metadata
    { id: 'block_parameter', label: 'Parameter', category: '01. Metadata', icon: 'fa fa-question', content: `<div class='DDBParameter'></div>` },
    { id: 'block_event', label: 'Event', category: '01. Metadata', icon: 'fa fa-bolt', content: `<div class='DDBEvent'></div>` },
    { id: 'block_javascript', label: 'JavaScript', category: '01. Metadata', icon: 'fa fa-code', content: `<div class='DDBJavaScript'></div>` },

    // 02. Container
    {
        id: 'block_tab',
        label: 'Tab',
        category: '02. Container',
        icon: 'fa fa-folder-o',
        content: `<fieldset class="DDBTab"><legend>Tab</legend><fieldset class="DDBSections"><legend>Sections</legend><fieldset class="DDBSection"><legend></legend></fieldset></fieldset></fieldset>`
    },
    { id: 'block_section', label: 'Section', category: '02. Container', icon: 'fa fa-columns', content: `<fieldset class='DDBSection'><legend></legend></fieldset>` },
    { id: 'block_header', label: 'Header', category: '02. Container', icon: 'fa fa-superscript', content: `<fieldset class='DDBHeader'><legend>Header</legend></fieldset>` },
    { id: 'block_tabheader', label: 'Tab Header', category: '02. Container', icon: 'fa fa-superscript', content: `<fieldset class='DDBTabHeader'><legend>Tab Header</legend></fieldset>` },
    { id: 'block_footer', label: 'Footer', category: '02. Container', icon: 'fa fa-subscript', content: `<fieldset class='DDBFooter'><legend>Footer</legend></fieldset>` },
    { id: 'block_tabfooter', label: 'Tab Footer', category: '02. Container', icon: 'fa fa-subscript', content: `<fieldset class='DDBTabFooter'><legend>Tab Footer</legend></fieldset>` },

    // 03. Control
    { id: 'block_label', label: 'Label', category: '03. Control', icon: 'fa fa-font', content: `<div class='DDBLabel'></div>` },
    { id: 'block_button', label: 'Button', category: '03. Control', icon: 'fa fa-square-o', content: `<div class='DDBButton'></div>` },
    { id: 'block_textbox', label: 'TextBox', category: '03. Control', icon: 'fa fa-pencil-square-o', content: controlContent('DDBControlTextBox') },
    { id: 'block_textarea', label: 'TextArea', category: '03. Control', icon: 'fa fa-sticky-note-o', content: controlContent('DDBControlTextArea') },
    { id: 'block_rich_text_box', label: 'RichTextBox', category: '03. Control', icon: 'fa fa-paragraph', content: controlContent('DDBControlRichTextBox') },
    { id: 'block_datetime', label: 'DateTime', category: '03. Control', icon: 'fa fa-calendar', content: controlContent('DDBControlDateTime') },
    { id: 'block_number', label: 'Number', category: '03. Control', icon: 'fa fa-usd', content: controlContent('DDBControlNumber') },
    { id: 'block_lookup', label: 'Lookup', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlLookup') },
    { id: 'block_regarding', label: 'Regarding', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlRegarding') },
    { id: 'block_multiselect_lookup', label: 'Multiselect Lookup', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlMultiselectLookup') },
    { id: 'block_iframe', label: 'Iframe', category: '03. Control', icon: 'fa fa-picture-o', content: controlContent('DDBControlIframe') },
    { id: 'block_dropdown', label: 'Dropdown', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlDropDown') },
    { id: 'block_optionset', label: 'OptionSet', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlOptionSet') },
    { id: 'block_entity_optionset', label: 'Entity OptionSet', category: '03. Control', icon: 'fa fa-caret-square-o-down', content: controlContent('DDBControlEntityOptionSet') },
    { id: 'block_twooptions', label: 'Two Options', category: '03. Control', icon: 'fa fa-check-square-o', content: controlContent('DDBControlTwoOptions') },
    { id: 'block_subgrid', label: 'Subgrid', category: '03. Control', icon: 'fa fa-table', content: controlContent('DDBControlSubgrid') },
    { id: 'block_chart', label: 'Chart', category: '03. Control', icon: 'fa fa-bar-chart', content: controlContent('DDBControlChart') },
    { id: 'block_advfind', label: 'Advanced Find', category: '03. Control', icon: 'fa fa-search', content: controlContent('DDBControlAdvFind') },
    { id: 'block_advfind_result', label: 'Advanced Find Result', category: '03. Control', icon: 'fa fa-search', content: controlContent('DDBControlAdvFindResult') },
    { id: 'block_advfind_and_result', label: 'Advanced Find And Result', category: '03. Control', icon: 'fa fa-search', content: controlContent('DDBControlAdvFindAndResult') },
    { id: 'block_upload', label: 'Upload', category: '03. Control', icon: 'fa fa-upload', content: controlContent('DDBControlUpload') },
    { id: 'block_custom_pcf', label: 'Custom PCF', category: '03. Control', icon: 'fa fa-puzzle-piece', content: controlContent('DDBControlCustomPcf') },
];

export { BLOCK_DEFINITIONS };

export default (editor, opts = {}) => {
    const blockManager = editor.BlockManager;
    BLOCK_DEFINITIONS.forEach(({ id, label, category, icon, content }) => {
        blockManager.add(id, {
            label,
            category,
            attributes: { class: icon },
            content,
        });
    });
};