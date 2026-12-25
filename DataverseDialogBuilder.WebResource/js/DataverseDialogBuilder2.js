var DataverseDialogBuilder_Demo = (function () {
    var DEMO_TAB_OPTIONS = [
        { text: 'Tab  1/20: LABEL', value: 1, tab: 'pl_tab_label' },
        { text: 'Tab  2/20: TEXTBOX', value: 2, tab: 'pl_tab_textbox' },
        { text: 'Tab  3/20: TEXTAREA', value: 3, tab: 'pl_tab_textarea' },
        { text: 'Tab  4/20: DATETIME', value: 4, tab: 'pl_tab_datetime' },
        { text: 'Tab  5/20: NUMBER', value: 5, tab: 'pl_tab_number' },
        { text: 'Tab  6/20: LOOKUP', value: 6, tab: 'pl_tab_lookup' },
        { text: 'Tab  7/20: REGARDING', value: 7, tab: 'pl_tab_regarding' },
        { text: 'Tab  8/20: IFRAME', value: 8, tab: 'pl_tab_iframe' },
        { text: 'Tab  9/20: DROPDOWN', value: 9, tab: 'pl_tab_dropdown' },
        { text: 'Tab 10/20: OPTIONSET', value: 10, tab: 'pl_tab_optionset' },
        { text: 'Tab 11/20: TWOOPTIONS', value: 11, tab: 'pl_tab_twooptions' },
        { text: 'Tab 12/20: SUBGRID', value: 12, tab: 'pl_tab_subgrid' },
        { text: 'Tab 13/20: CHART', value: 13, tab: 'pl_tab_chart' },
        { text: 'Tab 14/20: RICH TEXT BOX', value: 14, tab: 'pl_tab_rich_text_box' },
        { text: 'Tab 15/20: ENTITY OPTION SET', value: 15, tab: 'pl_tab_entity_optionset' },
        { text: 'Tab 16/20: ADVANCED FIND', value: 16, tab: 'pl_tab_advfind' },
        { text: 'Tab 17/20: ADVANCED FIND RESULT', value: 17, tab: 'pl_tab_advfind_result' },
        { text: 'Tab 18/20: UPLOAD', value: 18, tab: 'pl_tab_upload' },
        { text: 'Tab 19/20: ADVANCED FIND AND RESULT', value: 19, tab: 'pl_tab_advfind_and_result' },
        { text: 'Tab 20/20: MULTISELECT LOOKUP', value: 20, tab: 'pl_tab_multiselect_lookup' }
    ];

    async function OnLoad(executionContext) {
        const formContext = executionContext.getFormContext();

        formContext.getAttribute("pl_datetime3")?.setValue(new Date());
        formContext.getAttribute("pl_para_isdisabled")?.setValue('0');
        formContext.getAttribute("pl_para_targetentities")?.setValue('account,contact');
        dynamicAddOptionSets();

        function dynamicAddOptionSets() {
            const control_jump = formContext.getControl("pl_jump_to_tab");
            if (control_jump) {
                DEMO_TAB_OPTIONS.forEach(function (opt) {
                    control_jump.addOption({ text: opt.text, value: opt.value });
                });
                formContext.getAttribute("pl_jump_to_tab")?.setValue(2);
            }
            const control_pl_optionset1 = formContext.getControl("pl_optionset1");
            if (control_pl_optionset1) {
                control_pl_optionset1.addOption({ text: 'Dynamic OptionSet 1', value: 50000 });
                control_pl_optionset1.addOption({ text: 'Dynamic OptionSet 2', value: 50001 });
            }
            const control_pl_optionset4 = formContext.getControl("pl_optionset4");
            if (control_pl_optionset4) {
                control_pl_optionset4.addOption({ text: 'OptionSet 1', value: 50000 });
                control_pl_optionset4.addOption({ text: 'OptionSet 2', value: 50001 });
                control_pl_optionset4.addOption({ text: 'OptionSet 3', value: 50002 });
                control_pl_optionset4.addOption({ text: 'OptionSet 4', value: 50003 });
            }
        }
    }
    async function OnClickClose(executionContext) {
        const formContext = executionContext.getFormContext();
        formContext.ui.close();
    }
    async function OnClickMoveTab(executionContext, tabName) {
        const formContext = executionContext.getFormContext();
        formContext.ui.moveTo(tabName);
    }
    async function OnClickJumpTab(executionContext) {
        const formContext = executionContext.getFormContext();
        const selected = formContext.getAttribute("pl_jump_to_tab")?.getValue();
        const target = DEMO_TAB_OPTIONS.find(function (opt) { return opt.value === selected; });
        if (target) {
            formContext.ui.moveTo(target.tab);
        }
    }
    return {
        OnLoad,
        OnClickClose,
        OnClickMoveTab,
        OnClickJumpTab
    };
})();
var DataverseDialogBuilder_Preview = (function () {
    async function OnLoad(executionContext) {
        const formContext = executionContext.getFormContext();
        var session = sessionStorage.getItem('pl_dataversedialogbuilder_preview');
        const json = session === null ? { width: 400, height: 300 } : JSON.parse(session);
        formContext.getAttribute("pl_width").setValue(json.width);
        formContext.getAttribute("pl_height").setValue(json.height);

        formContext.getControl("pl_label_header").setLabel('Preview Dataverse Dialog Builder');
        formContext.getControl("pl_width").setLabel('Width');
        formContext.getControl("pl_height").setLabel('Height');
        formContext.getControl("pl_button_ok").setLabel('Ok');
        formContext.getControl("pl_button_cancel").setLabel('Cancel');
    }
    function buttonClick(executionContext, value) {
        var formContext = executionContext.getFormContext();
        var session = {
            width: formContext.getAttribute("pl_width").getValue(),
            height: formContext.getAttribute("pl_height").getValue(),
            button_click: value
        };
        sessionStorage.setItem('pl_dataversedialogbuilder_preview', JSON.stringify(session));
        formContext.ui.close();
    }
    async function OnClickOk(executionContext) {
        buttonClick(executionContext, 'ok');
    }
    async function OnClickCancel(executionContext) {
        buttonClick(executionContext, 'cancel');
    }
    return {
        OnLoad,
        OnClickOk,
        OnClickCancel
    }
})();
var DataverseDialogBuilder_Open = (function () {
    async function OnLoad(executionContext) {
        const formContext = executionContext.getFormContext();
        dynamicAddOptionSets();
        loadEngishLanguages();

        function dynamicAddOptionSets() {
            const control_pl_form_type = formContext.getControl("pl_form_type");
            control_pl_form_type.addOption({ text: 'Unmanaged', value: 0 });
            control_pl_form_type.addOption({ text: 'Managed', value: 1 });
            formContext.getAttribute("pl_form_type").addOnChange(pl_form_typeOnChange);
            formContext.getAttribute("pl_form_type").setValue(0);
            formContext.getAttribute("pl_form_type").fireOnChange();
            function pl_form_typeOnChange() {
                const formType = formContext.getAttribute("pl_form_type").getValue();
                formContext.getControl("pl_note").setVisible(formType === 1);
                filterForm(formType);
            }
            function filterForm(type) {
                const layoutXml = `
        <grid name='resultset' jump='name' select='0' preview='0' icon='1'>
            <row name='result' id='formid'>
                <cell name='name' width='200' />
                <cell name='uniquename' width='200' />
            </row>
        </grid>`;
                var fetchData = {
                    "type": "8",
                    "ismanaged": `${type}`
                };
                var fetchXml = [
                    "<fetch>",
                    "  <entity name='systemform'>",
                    "    <attribute name='formid'/>",
                    "    <attribute name='name'/>",
                    "    <attribute name='uniquename'/>",
                    "    <order attribute='name' descending='false'/>",
                    "    <filter type='and'>",
                    "      <condition attribute='type' operator='eq' value='", fetchData.type, "'/>",
                    "      <condition attribute='ismanaged' operator='eq' value='", fetchData.ismanaged, "'/>",
                    "    </filter>",
                    "  </entity>",
                    "</fetch>"
                ].join("");
                formContext.getControl("pl_system_form").addCustomView("00000000-0000-0000-0000-000000000001", 'systemform', 'Dataverse Dialog Builder', fetchXml, layoutXml, true)
            }
        }
        function loadEngishLanguages() {
            formContext.getControl("pl_label_header").setLabel('Open Dataverse Dialog Builder Form');
            formContext.getControl("pl_form_type").setLabel('Form Type');
            formContext.getControl("pl_system_form").setLabel('Dialog');
            formContext.getControl("pl_note").setLabel('You cannot save a managed form as unmanaged. However, you can update the metadata logical name to a different name and save it.');
            formContext.getControl("pl_button_ok").setLabel('Ok');
            formContext.getControl("pl_button_cancel").setLabel('Cancel');
        }
    }
    async function OnClickOk(executionContext) {
        const formContext = executionContext.getFormContext();
        if (formContext.getAttribute("pl_system_form").getValue() !== null) {
            var output = {
                FormId: formContext.getAttribute("pl_system_form").getValue()[0].id,
                ClickButton: 'Ok',
            }
            formContext.getAttribute('pl_output').setValue(JSON.stringify(output));
            formContext.ui.close();
        }
    }
    async function OnClickCancel(executionContext) {
        var formContext = executionContext.getFormContext();
        var output = {
            ClickButton: 'Cancel',
        }
        formContext.getAttribute('pl_output').setValue(JSON.stringify(output));
        formContext.ui.close();
    }
    return {
        OnLoad,
        OnClickOk,
        OnClickCancel
    }
})();