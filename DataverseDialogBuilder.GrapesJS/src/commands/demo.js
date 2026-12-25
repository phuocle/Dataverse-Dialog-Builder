import * as Const from '../const';
import * as Crm from '../crm';

export default function registerDemoCommand(editor) {
    const commandDemo = (editor) => {
        async function createDemoDialog() {

            const block_label = editor.Blocks.get('block_label').attributes.content;
            const block_tab = editor.Blocks.get('block_tab').attributes.content;
            const block_tabheader = editor.Blocks.get('block_tabheader').attributes.content;
            const block_tabfooter = editor.Blocks.get('block_tabfooter').attributes.content;
            const block_event = editor.Blocks.get('block_event').attributes.content;
            const block_parameter = editor.Blocks.get('block_parameter').attributes.content;
            const block_javascript = editor.Blocks.get('block_javascript').attributes.content;
            const block_button = editor.Blocks.get('block_button').attributes.content;
            const block_textbox = editor.Blocks.get('block_textbox').attributes.content;
            const block_datetime = editor.Blocks.get('block_datetime').attributes.content;
            const block_number = editor.Blocks.get('block_number').attributes.content;
            const block_lookup = editor.Blocks.get('block_lookup').attributes.content;
            const block_regarding = editor.Blocks.get('block_regarding').attributes.content;
            const block_iframe = editor.Blocks.get('block_iframe').attributes.content;
            const block_textarea = editor.Blocks.get('block_textarea').attributes.content;
            const block_dropdown = editor.Blocks.get('block_dropdown').attributes.content;
            const block_optionset = editor.Blocks.get('block_optionset').attributes.content;
            const block_twooptions = editor.Blocks.get('block_twooptions').attributes.content;
            const block_subgrid = editor.Blocks.get('block_subgrid').attributes.content;
            const block_chart = editor.Blocks.get('block_chart').attributes.content;
            const block_advfind = editor.Blocks.get('block_advfind').attributes.content;
            const block_advfind_and_result = editor.Blocks.get('block_advfind_and_result').attributes.content;
            const block_advfind_result = editor.Blocks.get('block_advfind_result').attributes.content;
            const block_rich_text_box = editor.Blocks.get('block_rich_text_box').attributes.content;
            const block_entity_optionset = editor.Blocks.get('block_entity_optionset').attributes.content;
            const block_upload = editor.Blocks.get('block_upload').attributes.content;
            const block_multiselect_lookup = editor.Blocks.get('block_multiselect_lookup').attributes.content;
            const languagecode = await Crm.GetLanguageCode();
            editor.addComponents(Const.NewDDBWithoutFooter);
            //METADATA
            const metadata = editor.getComponents().filter(c => c.attributes.type === 'MetadataComponent')[0];
            const event_onload = metadata.append(block_event)[0];
            event_onload.setAttributes({ ...event_onload.getAttributes(), eventtype: 'onload', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnLoad' })
            metadata.setAttributes({ ...metadata.getAttributes(), logicalname: 'pl_dataversedialogbuilder_demo', languagecode: `${languagecode}`, description: 'Dataverse Dialog Builder Demo', fulldescription: 'Show all controls that Dataverse Dialog Builder can create.', eventid: event_onload.getAttributes().uniqueid });

            const para_input = metadata.append(block_parameter)[0];
            para_input.setAttributes({ ...para_input.getAttributes(), logicalname: 'pl_parameter_input', parametertype: 'SafeString' });
            const para_fetchxml = metadata.append(block_parameter)[0];
            para_fetchxml.setAttributes({ ...para_fetchxml.getAttributes(), logicalname: 'pl_para_fetchxml', parametertype: 'SafeString' });
            const para_entitylogicalname = metadata.append(block_parameter)[0];
            para_entitylogicalname.setAttributes({ ...para_entitylogicalname.getAttributes(), logicalname: 'pl_para_entitylogicalname', parametertype: 'SafeString' });
            const para_validationerrormessage = metadata.append(block_parameter)[0];
            para_validationerrormessage.setAttributes({ ...para_validationerrormessage.getAttributes(), logicalname: 'pl_para_validationerrormessage', parametertype: 'SafeString' });
            const para_isvalid = metadata.append(block_parameter)[0];
            para_isvalid.setAttributes({ ...para_isvalid.getAttributes(), logicalname: 'pl_para_isvalid', parametertype: 'Boolean' });
            const para_layout_xml = metadata.append(block_parameter)[0];
            para_layout_xml.setAttributes({ ...para_layout_xml.getAttributes(), logicalname: 'pl_para_layout_xml', parametertype: 'SafeString' });
            const para_selected_records = metadata.append(block_parameter)[0];
            para_selected_records.setAttributes({ ...para_selected_records.getAttributes(), logicalname: 'pl_para_selected_records', parametertype: 'SafeString' });
            const para_entity_type = metadata.append(block_parameter)[0];
            para_entity_type.setAttributes({ ...para_entity_type.getAttributes(), logicalname: 'pl_para_entity_type', parametertype: 'SafeString' });
            const para_attachment_file_name = metadata.append(block_parameter)[0];
            para_attachment_file_name.setAttributes({ ...para_attachment_file_name.getAttributes(), logicalname: 'pl_para_attachment_file_name', parametertype: 'SafeString' });
            const para_uploaded_file_size = metadata.append(block_parameter)[0];
            para_uploaded_file_size.setAttributes({ ...para_uploaded_file_size.getAttributes(), logicalname: 'pl_para_uploaded_file_size', parametertype: 'Integer' });

            const para_entity_records = metadata.append(block_parameter)[0];
            para_entity_records.setAttributes({ ...para_entity_records.getAttributes(), logicalname: 'pl_para_entity_records', parametertype: 'SafeString' });

            const para_targetentities = metadata.append(block_parameter)[0];
            para_targetentities.setAttributes({ ...para_targetentities.getAttributes(), logicalname: 'pl_para_targetentities', parametertype: 'SafeString' });
            const para_selectedentities = metadata.append(block_parameter)[0];
            para_selectedentities.setAttributes({ ...para_selectedentities.getAttributes(), logicalname: 'pl_para_selectedentities', parametertype: 'SafeString' });
            const para_isdisabled = metadata.append(block_parameter)[0];
            para_isdisabled.setAttributes({ ...para_isdisabled.getAttributes(), logicalname: 'pl_para_isdisabled', parametertype: 'SafeString' });
            const para_disablemru = metadata.append(block_parameter)[0];
            para_disablemru.setAttributes({ ...para_disablemru.getAttributes(), logicalname: 'pl_para_disablemru', parametertype: 'SafeString' });


            const javascript_moment = metadata.append(block_javascript)[0];
            javascript_moment.setAttributes({ ...javascript_moment.getAttributes(), lib: 'pl_/js/moment-with-locales.min.js' });

            const event_onclick_label_previous = metadata.append(block_event)[0];
            event_onclick_label_previous.setAttributes({ ...event_onclick_label_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_label'" });
            const event_onclick_textbox_next = metadata.append(block_event)[0];
            event_onclick_textbox_next.setAttributes({ ...event_onclick_textbox_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_textbox'" });
            const event_onclick_textbox_previous = metadata.append(block_event)[0];
            event_onclick_textbox_previous.setAttributes({ ...event_onclick_textbox_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_textbox'" });

            const event_onclick_textarea_next = metadata.append(block_event)[0];
            event_onclick_textarea_next.setAttributes({ ...event_onclick_textarea_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_textarea'" });
            const event_onclick_textarea_previous = metadata.append(block_event)[0];
            event_onclick_textarea_previous.setAttributes({ ...event_onclick_textarea_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_textarea'" });

            const event_onclick_datetime_next = metadata.append(block_event)[0];
            event_onclick_datetime_next.setAttributes({ ...event_onclick_datetime_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_datetime'" });
            const event_onclick_datetime_previous = metadata.append(block_event)[0];
            event_onclick_datetime_previous.setAttributes({ ...event_onclick_datetime_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_datetime'" });

            const event_onclick_number_previous = metadata.append(block_event)[0];
            event_onclick_number_previous.setAttributes({ ...event_onclick_number_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_number'" });
            const event_onclick_number_next = metadata.append(block_event)[0];
            event_onclick_number_next.setAttributes({ ...event_onclick_number_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_number'" });

            const event_onclick_lookup_previous = metadata.append(block_event)[0];
            event_onclick_lookup_previous.setAttributes({ ...event_onclick_lookup_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_lookup'" });
            const event_onclick_lookup_next = metadata.append(block_event)[0];
            event_onclick_lookup_next.setAttributes({ ...event_onclick_lookup_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_lookup'" });

            const event_onclick_regarding_previous = metadata.append(block_event)[0];
            event_onclick_regarding_previous.setAttributes({ ...event_onclick_regarding_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_regarding'" });
            const event_onclick_regarding_next = metadata.append(block_event)[0];
            event_onclick_regarding_next.setAttributes({ ...event_onclick_regarding_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_regarding'" });

            const event_onclick_iframe_previous = metadata.append(block_event)[0];
            event_onclick_iframe_previous.setAttributes({ ...event_onclick_iframe_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_iframe'" });
            const event_onclick_iframe_next = metadata.append(block_event)[0];
            event_onclick_iframe_next.setAttributes({ ...event_onclick_iframe_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_iframe'" });

            const event_onclick_dropdown_previous = metadata.append(block_event)[0];
            event_onclick_dropdown_previous.setAttributes({ ...event_onclick_dropdown_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_dropdown'" });
            const event_onclick_dropdown_next = metadata.append(block_event)[0];
            event_onclick_dropdown_next.setAttributes({ ...event_onclick_dropdown_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_dropdown'" });

            const event_onclick_optionset_previous = metadata.append(block_event)[0];
            event_onclick_optionset_previous.setAttributes({ ...event_onclick_optionset_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_optionset'" });
            const event_onclick_optionset_next = metadata.append(block_event)[0];
            event_onclick_optionset_next.setAttributes({ ...event_onclick_optionset_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_optionset'" });

            const event_onclick_twooptions_previous = metadata.append(block_event)[0];
            event_onclick_twooptions_previous.setAttributes({ ...event_onclick_twooptions_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_twooptions'" });
            const event_onclick_twooptions_next = metadata.append(block_event)[0];
            event_onclick_twooptions_next.setAttributes({ ...event_onclick_twooptions_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_twooptions'" });

            const event_onclick_subgrid_previous = metadata.append(block_event)[0];
            event_onclick_subgrid_previous.setAttributes({ ...event_onclick_subgrid_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_subgrid'" });
            const event_onclick_subgrid_next = metadata.append(block_event)[0];
            event_onclick_subgrid_next.setAttributes({ ...event_onclick_subgrid_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_subgrid'" });

            const event_onclick_chart_previous = metadata.append(block_event)[0];
            event_onclick_chart_previous.setAttributes({ ...event_onclick_chart_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_chart'" });
            const event_onclick_chart_next = metadata.append(block_event)[0];
            event_onclick_chart_next.setAttributes({ ...event_onclick_chart_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_chart'" });

            const event_onclick_rtb_previous = metadata.append(block_event)[0];
            event_onclick_rtb_previous.setAttributes({ ...event_onclick_rtb_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_rich_text_box'" });
            const event_onclick_rtb_next = metadata.append(block_event)[0];
            event_onclick_rtb_next.setAttributes({ ...event_onclick_rtb_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_rich_text_box'" });

            const event_onclick_entity_optionset_previous = metadata.append(block_event)[0];
            event_onclick_entity_optionset_previous.setAttributes({ ...event_onclick_entity_optionset_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_entity_optionset'" });
            const event_onclick_entity_optionset_next = metadata.append(block_event)[0];
            event_onclick_entity_optionset_next.setAttributes({ ...event_onclick_entity_optionset_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_entity_optionset'" });

            const event_onclick_advfind_previous = metadata.append(block_event)[0];
            event_onclick_advfind_previous.setAttributes({ ...event_onclick_advfind_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind'" });
            const event_onclick_advfind_next = metadata.append(block_event)[0];
            event_onclick_advfind_next.setAttributes({ ...event_onclick_advfind_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind'" });

            const event_onclick_advfind_result_previous = metadata.append(block_event)[0];
            event_onclick_advfind_result_previous.setAttributes({ ...event_onclick_advfind_result_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind_result'" });
            const event_onclick_advfind_result_next = metadata.append(block_event)[0];
            event_onclick_advfind_result_next.setAttributes({ ...event_onclick_advfind_result_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind_result'" });

            const event_onclick_upload_previous = metadata.append(block_event)[0];
            event_onclick_upload_previous.setAttributes({ ...event_onclick_upload_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_upload'" });
            const event_onclick_upload_next = metadata.append(block_event)[0];
            event_onclick_upload_next.setAttributes({ ...event_onclick_upload_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_upload'" });

            const event_onclick_advfind_and_result_previous = metadata.append(block_event)[0];
            event_onclick_advfind_and_result_previous.setAttributes({ ...event_onclick_advfind_and_result_previous.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind_and_result'" });
            const event_onclick_advfind_and_result_next = metadata.append(block_event)[0];
            event_onclick_advfind_and_result_next.setAttributes({ ...event_onclick_advfind_and_result_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_advfind_and_result'" });

            const event_onclick_multiselect_lookup_next = metadata.append(block_event)[0];
            event_onclick_multiselect_lookup_next.setAttributes({ ...event_onclick_multiselect_lookup_next.getAttributes(), eventtype: 'onclick', lib: 'pl_/js/DataverseDialogBuilder2.js', func: 'DataverseDialogBuilder_Demo.OnClickMoveTab', parameters: "'pl_tab_multiselect_lookup'" });
            //HEADER
            const header = editor.getComponents().filter(c => c.attributes.type === 'HeaderComponent')[0];
            const header_label1 = header.append(block_label)[0];
            header_label1.setAttributes({ ...header_label1.getAttributes(), rows: '1', label: 'Dataverse Dialog Builder', visible: '1', istitle: '1', logicalname: 'pl_header_label1' });
            const header_label2 = header.append(block_label)[0];
            header_label2.setAttributes({ ...header_label2.getAttributes(), rows: '1', label: 'v.1.0', visible: '1', istitle: '0', logicalname: 'pl_header_label2' });
            //TABS
            const [viewid_AccountLookupView, viewid_ActiveAccounts, viewid_AllAccounts, visualizationid_NewAccountsByMonth] = await Promise.all([
                Crm.GetViewId("account", "Account Lookup View"),
                Crm.GetViewId("account", "Active Accounts"),
                Crm.GetViewId("account", "All Accounts"),
                Crm.GetVisualizationId("account", "New Accounts By Month"),
            ]);
            const totalTabs = 20;
            const tabs = editor.getComponents().filter(c => c.attributes.type === 'TabsComponent')[0];

            const tab01 = tabs.findType('TabComponent')[0];
            {
                tab01.setAttributes({ ...tab01.getAttributes(), logicalname: 'pl_tab_label' });
                const tab01_sections = tab01.findType("SectionsComponent")[0];
                const tab01_section = tab01_sections.findType("SectionComponent")[0];
                tab01_section.setAttributes({ ...tab01_section.getAttributes(), logicalname: 'pl_tab01_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const label1 = tab01_section.append(block_label)[0];
                label1.setAttributes({ ...label1.getAttributes(), rows: '1', label: `Tab  1/${totalTabs}: LABEL`, visible: '1', logicalname: 'pl_label1' });
                const label2 = tab01_section.append(block_label)[0];
                label2.setAttributes({ ...label2.getAttributes(), rows: '1', label: `Tab  2/${totalTabs}: TEXTBOX`, visible: '1', logicalname: 'pl_label2' });
                const label3 = tab01_section.append(block_label)[0];
                label3.setAttributes({ ...label3.getAttributes(), rows: '1', label: `Tab  3/${totalTabs}: TEXTAREA`, visible: '1', logicalname: 'pl_label3' });
                const label4 = tab01_section.append(block_label)[0];
                label4.setAttributes({ ...label4.getAttributes(), rows: '1', label: `Tab  4/${totalTabs}: DATETIME`, visible: '1', logicalname: 'pl_label4' });
                const label5 = tab01_section.append(block_label)[0];
                label5.setAttributes({ ...label5.getAttributes(), rows: '1', label: `Tab  5/${totalTabs}: NUMBER`, visible: '1', logicalname: 'pl_label5' });
                const label6 = tab01_section.append(block_label)[0];
                label6.setAttributes({ ...label6.getAttributes(), rows: '1', label: `Tab  6/${totalTabs}: LOOKUP`, visible: '1', logicalname: 'pl_label6' });
                const label7 = tab01_section.append(block_label)[0];
                label7.setAttributes({ ...label7.getAttributes(), rows: '1', label: `Tab  7/${totalTabs}: REGARDING`, visible: '1', logicalname: 'pl_label7' });
                const label8 = tab01_section.append(block_label)[0];
                label8.setAttributes({ ...label8.getAttributes(), rows: '1', label: `Tab  8/${totalTabs}: IFRAME`, visible: '1', logicalname: 'pl_label8' });
                const label9 = tab01_section.append(block_label)[0];
                label9.setAttributes({ ...label9.getAttributes(), rows: '1', label: `Tab  9/${totalTabs}: DROPDOWN`, visible: '1', logicalname: 'pl_label9' });
                const label10 = tab01_section.append(block_label)[0];
                label10.setAttributes({ ...label10.getAttributes(), rows: '1', label: `Tab 10/${totalTabs}: OPTIONSET`, visible: '1', logicalname: 'pl_label10' });
                const label11 = tab01_section.append(block_label)[0];
                label11.setAttributes({ ...label11.getAttributes(), rows: '1', label: `Tab 11/${totalTabs}: TWOOPTIONS`, visible: '1', logicalname: 'pl_label11' });
                const label12 = tab01_section.append(block_label)[0];
                label12.setAttributes({ ...label12.getAttributes(), rows: '1', label: `Tab 12/${totalTabs}: SUBGRID`, visible: '1', logicalname: 'pl_label12' });
                const label13 = tab01_section.append(block_label)[0];
                label13.setAttributes({ ...label13.getAttributes(), rows: '1', label: `Tab 13/${totalTabs}: CHART`, visible: '1', logicalname: 'pl_label13' });
                const label14 = tab01_section.append(block_label)[0];
                label14.setAttributes({ ...label14.getAttributes(), rows: '1', label: `Tab 14/${totalTabs}: RICH TEXT BOX`, visible: '1', logicalname: 'pl_label14' });
                const label15 = tab01_section.append(block_label)[0];
                label15.setAttributes({ ...label15.getAttributes(), rows: '1', label: `Tab 15/${totalTabs}: ENTITY OPTION SET`, visible: '1', logicalname: 'pl_label15' });
                const label16 = tab01_section.append(block_label)[0];
                label16.setAttributes({ ...label16.getAttributes(), rows: '1', label: `Tab 16/${totalTabs}: ADVANCED FIND`, visible: '1', logicalname: 'pl_label16' });
                const label17 = tab01_section.append(block_label)[0];
                label17.setAttributes({ ...label17.getAttributes(), rows: '1', label: `Tab 17/${totalTabs}: ADVANCED FIND RESULT`, visible: '1', logicalname: 'pl_label17' });
                const label18 = tab01_section.append(block_label)[0];
                label18.setAttributes({ ...label18.getAttributes(), rows: '1', label: `Tab 18/${totalTabs}: UPLOAD`, visible: '1', logicalname: 'pl_label18' });
                const label19 = tab01_section.append(block_label)[0];
                label19.setAttributes({ ...label19.getAttributes(), rows: '1', label: `Tab 19/${totalTabs}: ADVANCED FIND AND RESULT`, visible: '1', logicalname: 'pl_label19' });
                const label20 = tab01_section.append(block_label)[0];
                label20.setAttributes({ ...label20.getAttributes(), rows: '1', label: `Tab 20/${totalTabs}: MULTISELECT LOOKUP`, visible: '1', logicalname: 'pl_label20' });

                const hide = tab01_section.append(block_label)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_label_hide', label: 'HIDE', rows: '1', required: '1', disabled: '1', visible: `0` });

                const tab01_tabheader = tab01.append(block_tabheader, { at: 0 })[0];
                const tab01_tabheader_label1 = tab01_tabheader.append(block_label)[0];
                tab01_tabheader_label1.setAttributes({ ...tab01_tabheader_label1.getAttributes(), rows: '1', label: `LABEL (1/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab01_tabheader_label1' });
                const tab01_tabheader_label2 = tab01_tabheader.append(block_label)[0];
                tab01_tabheader_label2.setAttributes({ ...tab01_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays LABEL controls that you can add to the HEADER, TABHEADER, or SECTION with the setting 'Title' set to true or false.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab01_tabheader_label2' });
                const tab01_tabfooter = tab01.append(block_tabfooter)[0];
                const button_textbox_next = tab01_tabfooter.append(block_button)[0];
                button_textbox_next.setAttributes({ ...button_textbox_next.getAttributes(), logicalname: 'button_textbox_next', label: 'Next [2] TEXTBOX', eventid: event_onclick_textbox_next.getAttributes().uniqueid });
            }
            const tab02 = tabs.append(block_tab)[0];
            {
                tab02.setAttributes({ ...tab02.getAttributes(), logicalname: 'pl_tab_textbox' });
                const tab02_sections = tab02.findType("SectionsComponent")[0];
                const tab02_section = tab02_sections.findType("SectionComponent")[0];
                tab02_section.setAttributes({ ...tab02_section.getAttributes(), logicalname: 'pl_tab02_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const textbox1 = tab02_section.append(block_textbox)[0];
                textbox1.setAttributes({ ...textbox1.getAttributes(), logicalname: 'pl_textbox1', textboxtype: 'Text', label: 'Text', maxlength: 20, required: '1' });
                const textbox2 = tab02_section.append(block_textbox)[0];
                textbox2.setAttributes({ ...textbox2.getAttributes(), logicalname: 'pl_textbox2', textboxtype: 'Email', label: 'Email', maxlength: 200, required: '1' });
                const textbox3 = tab02_section.append(block_textbox)[0];
                textbox3.setAttributes({ ...textbox3.getAttributes(), logicalname: 'pl_textbox3', textboxtype: 'URL', label: 'URL', maxlength: 100, required: '1' });
                const textbox4 = tab02_section.append(block_textbox)[0];
                textbox4.setAttributes({ ...textbox4.getAttributes(), logicalname: 'pl_textbox4', textboxtype: 'Ticker Symbol', label: 'Ticker Symbol', maxlength: 100, required: '1' });
                const textbox5 = tab02_section.append(block_textbox)[0];
                textbox5.setAttributes({ ...textbox5.getAttributes(), logicalname: 'pl_textbox5', textboxtype: 'Phone', label: 'Phone', maxlength: 20, required: '1' });

                const hide = tab02_section.append(block_textbox)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_textbox_hide', textboxtype: 'Text', label: 'HIDE', maxlength: 10, required: '1', disabled: '1', visible: `0` });

                const tab02_tabheader = tab02.append(block_tabheader, { at: 0 })[0];
                const tab02_tabheader_label1 = tab02_tabheader.append(block_label)[0];
                tab02_tabheader_label1.setAttributes({ ...tab02_tabheader_label1.getAttributes(), rows: '1', label: `TEXTBOX (2/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab02_tabheader_label1' });
                const tab02_tabheader_label2 = tab02_tabheader.append(block_label)[0];
                tab02_tabheader_label2.setAttributes({ ...tab02_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays TEXTBOX controls that you can add to a SECTION. TEXTBOX has five types: Text, Email, URL, Ticker Symbol, and Phone that you can configure.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab02_tabheader_label2' });
                const tab02_tabfooter = tab02.append(block_tabfooter)[0];
                const button_label_previous = tab02_tabfooter.append(block_button)[0];
                button_label_previous.setAttributes({ ...button_label_previous.getAttributes(), logicalname: 'button_label_previous', label: 'Previous [1] LABEL', eventid: event_onclick_label_previous.getAttributes().uniqueid });
                const button_textarea_next = tab02_tabfooter.append(block_button)[0];
                button_textarea_next.setAttributes({ ...button_textarea_next.getAttributes(), logicalname: 'button_textarea_next', label: 'Next [3] TEXTAREA', eventid: event_onclick_textarea_next.getAttributes().uniqueid });
            }
            const tab03 = tabs.append(block_tab)[0];
            {
                tab03.setAttributes({ ...tab03.getAttributes(), logicalname: 'pl_tab_textarea' });
                const tab03_sections = tab03.findType("SectionsComponent")[0];
                const tab03_section = tab03_sections.findType("SectionComponent")[0];
                tab03_section.setAttributes({ ...tab03_section.getAttributes(), logicalname: 'pl_tab03_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const textarea1 = tab03_section.append(block_textarea)[0];
                textarea1.setAttributes({ ...textarea1.getAttributes(), logicalname: 'pl_textarea1', label: 'Text Area', maxlength: 2000, rows: 5, required: '1' });

                const hide = tab03_section.append(block_textarea)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_textarea_hide', label: 'HIDE', maxlength: 200, rows: 3, required: '1', disabled: '1', visible: `0` });

                const tab03_tabheader = tab03.append(block_tabheader, { at: 0 })[0];
                const tab03_tabheader_label1 = tab03_tabheader.append(block_label)[0];
                tab03_tabheader_label1.setAttributes({ ...tab03_tabheader_label1.getAttributes(), rows: '1', label: `TEXTAREA (3/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab03_tabheader_label1' });
                const tab03_tabheader_label2 = tab03_tabheader.append(block_label)[0];
                tab03_tabheader_label2.setAttributes({ ...tab03_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays TEXTAREA controls that you can add to a SECTION. By default, they use 3 rows for height control, but you can adjust this as needed.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab03_tabheader_label2' });
                const tab03_tabfooter = tab03.append(block_tabfooter)[0];
                const button_textbox_previous = tab03_tabfooter.append(block_button)[0];
                button_textbox_previous.setAttributes({ ...button_textbox_previous.getAttributes(), logicalname: 'button_textbox_previous', label: 'Previous [2] TEXTBOX', eventid: event_onclick_textbox_previous.getAttributes().uniqueid });
                const button_datetime_next = tab03_tabfooter.append(block_button)[0];
                button_datetime_next.setAttributes({ ...button_datetime_next.getAttributes(), logicalname: 'button_datetime_next', label: 'Next [4] DATETIME', eventid: event_onclick_datetime_next.getAttributes().uniqueid });
            }
            const tab04 = tabs.append(block_tab)[0];
            {
                tab04.setAttributes({ ...tab04.getAttributes(), logicalname: 'pl_tab_datetime' });
                const tab04_sections = tab04.findType("SectionsComponent")[0];
                const tab04_section = tab04_sections.findType("SectionComponent")[0];
                tab04_section.setAttributes({ ...tab04_section.getAttributes(), logicalname: 'pl_tab04_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const datetime1 = tab04_section.append(block_datetime)[0];
                datetime1.setAttributes({ ...datetime1.getAttributes(), logicalname: 'pl_datetime1', datetimetype: 'DateAndTime', label: 'Date Time', required: '1' });
                const datetime2 = tab04_section.append(block_datetime)[0];
                datetime2.setAttributes({ ...datetime2.getAttributes(), logicalname: 'pl_datetime2', datetimetype: 'Date', label: 'Date', required: '1' });
                const datetime3 = tab04_section.append(block_datetime)[0];
                datetime3.setAttributes({ ...datetime3.getAttributes(), logicalname: 'pl_datetime3', datetimetype: 'Time', label: 'Time', required: '1' });
                const hide = tab04_section.append(block_datetime)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_datetime_hide', datetimetype: 'Date', label: 'HIDE', required: '1', disabled: '1', visible: `0` });

                const tab04_tabheader = tab04.append(block_tabheader, { at: 0 })[0];
                const tab04_tabheader_label1 = tab04_tabheader.append(block_label)[0];
                tab04_tabheader_label1.setAttributes({ ...tab04_tabheader_label1.getAttributes(), rows: '1', label: `DATETIME (4/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab04_tabheader_label1' });
                const tab04_tabheader_label2 = tab04_tabheader.append(block_label)[0];
                tab04_tabheader_label2.setAttributes({ ...tab04_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays DATETIME controls that you can add to a SECTION. DATETIME has three types: Date Time, Date, and Time that you can configure.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab04_tabheader_label2' });
                const tab04_tabheader_label3 = tab04_tabheader.append(block_label)[0];
                tab04_tabheader_label3.setAttributes({ ...tab04_tabheader_label3.getAttributes(), rows: '1', label: `Note: When you configure Time type, make sure to set the Date value for this control during the OnLoad event.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab04_tabheader_label3' });
                const tab04_tabfooter = tab04.append(block_tabfooter)[0];
                const button_textarea_previous = tab04_tabfooter.append(block_button)[0];
                button_textarea_previous.setAttributes({ ...button_textarea_previous.getAttributes(), logicalname: 'button_textarea_previous', label: 'Previous [3] TEXTAREA', eventid: event_onclick_textarea_previous.getAttributes().uniqueid });
                const button_number_next = tab04_tabfooter.append(block_button)[0];
                button_number_next.setAttributes({ ...button_number_next.getAttributes(), logicalname: 'button_number_next', label: 'Next [5] NUMBER', eventid: event_onclick_number_next.getAttributes().uniqueid });
            }
            const tab05 = tabs.append(block_tab)[0];
            {
                tab05.setAttributes({ ...tab05.getAttributes(), logicalname: 'pl_tab_number' });
                const tab05_sections = tab05.findType("SectionsComponent")[0];
                const tab05_section = tab05_sections.findType("SectionComponent")[0];
                tab05_section.setAttributes({ ...tab05_section.getAttributes(), logicalname: 'pl_tab05_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const number1 = tab05_section.append(block_number)[0];
                number1.setAttributes({ ...number1.getAttributes(), logicalname: 'pl_number1', numbertype: 'WholeNumber', label: 'Whole Number', required: '1', minvalue: 1, maxvalue: 100 });
                const number2 = tab05_section.append(block_number)[0];
                number2.setAttributes({ ...number2.getAttributes(), logicalname: 'pl_number2', numbertype: 'DecimalNumber', label: 'Decimal Number', required: '1', minvalue: 1000, maxvalue: 100000, precision: 1 });
                const number3 = tab05_section.append(block_number)[0];
                number3.setAttributes({ ...number3.getAttributes(), logicalname: 'pl_number3', numbertype: 'FloatingPointNumber', label: 'Floating Point Number', required: '1', minvalue: -100, maxvalue: 100, precision: 2 });
                const number4 = tab05_section.append(block_number)[0];
                number4.setAttributes({ ...number4.getAttributes(), logicalname: 'pl_number4', numbertype: 'Currency', label: 'Currency', required: '1', minvalue: 0, maxvalue: 1000, precision: 4 });

                const hide = tab05_section.append(block_number)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_number_hide', numbertype: 'Currency', label: 'HIDE', required: '1', minvalue: 0, maxvalue: 1000, precision: 4, disabled: '1', visible: `0` });

                const tab05_tabheader = tab05.append(block_tabheader, { at: 0 })[0];
                const tab05_tabheader_label1 = tab05_tabheader.append(block_label)[0];
                tab05_tabheader_label1.setAttributes({ ...tab05_tabheader_label1.getAttributes(), rows: '1', label: `NUMBER (5/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab05_tabheader_label1' });
                const tab05_tabheader_label2 = tab05_tabheader.append(block_label)[0];
                tab05_tabheader_label2.setAttributes({ ...tab05_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays NUMBER controls that you can add to a SECTION. NUMBER has four types: Whole Number, Decimal Number, Floating Point Number, and Currency that you can configure.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab05_tabheader_label2' });
                const tab05_tabheader_label3 = tab05_tabheader.append(block_label)[0];
                tab05_tabheader_label3.setAttributes({ ...tab05_tabheader_label3.getAttributes(), rows: '1', label: `Note: The symbol of the currency type will be displayed as the base currency. You cannot change it.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab05_tabheader_label3' });
                const tab05_tabfooter = tab05.append(block_tabfooter)[0];
                const button_datetime_previous = tab05_tabfooter.append(block_button)[0];
                button_datetime_previous.setAttributes({ ...button_datetime_previous.getAttributes(), logicalname: 'button_datetime_previous', label: 'Previous [4] DATETIME', eventid: event_onclick_datetime_previous.getAttributes().uniqueid });
                const button_lookup_next = tab05_tabfooter.append(block_button)[0];
                button_lookup_next.setAttributes({ ...button_lookup_next.getAttributes(), logicalname: 'button_lookup_next', label: 'Next [6] LOOKUP', eventid: event_onclick_lookup_next.getAttributes().uniqueid });
            }
            const tab06 = tabs.append(block_tab)[0];
            {
                tab06.setAttributes({ ...tab06.getAttributes(), logicalname: 'pl_tab_lookup' });
                const tab06_sections = tab06.findType("SectionsComponent")[0];
                const tab06_section = tab06_sections.findType("SectionComponent")[0];
                tab06_section.setAttributes({ ...tab06_section.getAttributes(), logicalname: 'pl_tab06_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const lookup1 = tab06_section.append(block_lookup)[0];
                lookup1.setAttributes({ ...lookup1.getAttributes(), logicalname: 'pl_lookup1', label: 'Lookup', entitylogicalname01: 'account', viewid01: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, usemainformdialogforcreate: '1', usemainformdialogforedit: '1', required: '1' });
                const lookup2 = tab06_section.append(block_lookup)[0];
                const [viewid_DisabledUsers, viewid_UserLookupView, viewid_TeamsLookupView] = await Promise.all([
                    Crm.GetViewId("systemuser", "Disabled Users"),
                    Crm.GetViewId("systemuser", "User Lookup View"),
                    Crm.GetViewId("team", "Teams Lookup View"),
                ]);
                lookup2.setAttributes({ ...lookup2.getAttributes(), logicalname: 'pl_lookup2', label: 'Multiselect Lookup', entitylogicalname01: 'systemuser', viewid01: `${viewid_UserLookupView},${viewid_DisabledUsers}`, entitylogicalname02: 'team', viewid02: viewid_TeamsLookupView, required: '1' });

                const hide = tab06_section.append(block_lookup)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_lookup_hide', label: 'HIDE', entitylogicalname01: 'account', viewid01: viewid_AccountLookupView, disabled: '1', required: '1', visible: `0` });

                const tab06_tabheader = tab06.append(block_tabheader, { at: 0 })[0];
                const tab06_tabheader_label1 = tab06_tabheader.append(block_label)[0];
                tab06_tabheader_label1.setAttributes({ ...tab06_tabheader_label1.getAttributes(), rows: '1', label: `LOOKUP (6/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab06_tabheader_label1' });
                const tab06_tabheader_label2 = tab06_tabheader.append(block_label)[0];
                tab06_tabheader_label2.setAttributes({ ...tab06_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays LOOKUP controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab06_tabheader_label2' });
                const tab06_tabfooter = tab06.append(block_tabfooter)[0];
                const button_number_previous = tab06_tabfooter.append(block_button)[0];
                button_number_previous.setAttributes({ ...button_number_previous.getAttributes(), logicalname: 'button_number_previous', label: 'Previous [5] NUMBER', eventid: event_onclick_number_previous.getAttributes().uniqueid });
                const button_regarding_next = tab06_tabfooter.append(block_button)[0];
                button_regarding_next.setAttributes({ ...button_regarding_next.getAttributes(), logicalname: 'button_regarding_next', label: 'Next [7] REGARDING', eventid: event_onclick_regarding_next.getAttributes().uniqueid });
            }
            const tab07 = tabs.append(block_tab)[0];
            {
                tab07.setAttributes({ ...tab07.getAttributes(), logicalname: 'pl_tab_regarding' });
                const tab07_sections = tab07.findType("SectionsComponent")[0];
                const tab07_section = tab07_sections.findType("SectionComponent")[0];
                tab07_section.setAttributes({ ...tab07_section.getAttributes(), logicalname: 'pl_tab07_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const regarding1 = tab07_section.append(block_regarding)[0];
                regarding1.setAttributes({ ...regarding1.getAttributes(), logicalname: 'pl_regarding1', label: 'Regarding', required: '1' });
                const hide = tab07_section.append(block_regarding)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_regarding_hide', label: 'HIDE', disabled: '1', required: '1', visible: `0` });

                const tab07_tabheader = tab07.append(block_tabheader, { at: 0 })[0];
                const tab07_tabheader_label1 = tab07_tabheader.append(block_label)[0];
                tab07_tabheader_label1.setAttributes({ ...tab07_tabheader_label1.getAttributes(), rows: '1', label: `REGARDING (7/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab07_tabheader_label' });
                const tab07_tabheader_label2 = tab07_tabheader.append(block_label)[0];
                tab07_tabheader_label2.setAttributes({ ...tab07_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays REGARDING controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab07_tabheader_label2' });
                const tab07_tabheader_label3 = tab07_tabheader.append(block_label)[0];
                tab07_tabheader_label3.setAttributes({ ...tab07_tabheader_label3.getAttributes(), rows: '1', label: `Note: The REGARDING controls are the same as LOOKUP controls, but they select all entities that have the Activity setting set to true.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab07_tabheader_label3' });
                const tab07_tabfooter = tab07.append(block_tabfooter)[0];
                const button_lookup_previous = tab07_tabfooter.append(block_button)[0];
                button_lookup_previous.setAttributes({ ...button_lookup_previous.getAttributes(), logicalname: 'button_lookup_previous', label: 'Previous [6] LOOKUP', eventid: event_onclick_lookup_previous.getAttributes().uniqueid });
                const button_iframe_next = tab07_tabfooter.append(block_button)[0];
                button_iframe_next.setAttributes({ ...button_iframe_next.getAttributes(), logicalname: 'button_iframe_next', label: 'Next [8] IFRAME', eventid: event_onclick_iframe_next.getAttributes().uniqueid });
            }
            const tab08 = tabs.append(block_tab)[0];
            {
                tab08.setAttributes({ ...tab08.getAttributes(), logicalname: 'pl_tab_iframe' });
                const tab08_sections = tab08.findType("SectionsComponent")[0];
                const tab08_section = tab08_sections.findType("SectionComponent")[0];
                tab08_section.setAttributes({ ...tab08_section.getAttributes(), logicalname: 'pl_tab08_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const iframe1 = tab08_section.append(block_iframe)[0];
                iframe1.setAttributes({ ...iframe1.getAttributes(), logicalname: 'pl_iframe1', label: '', url: 'pl_/html/WebResource.html', rows: 5 });
                const hide = tab08_section.append(block_iframe)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_iframe_hide', label: 'HIDE', visible: `0`, rows: 3, url: 'pl_/html/WebResource.html' });

                const tab08_tabheader = tab08.append(block_tabheader, { at: 0 })[0];
                const tab08_tabheader_label1 = tab08_tabheader.append(block_label)[0];
                tab08_tabheader_label1.setAttributes({ ...tab08_tabheader_label1.getAttributes(), rows: '1', label: `IFRAME (8/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab08_tabheader_label1' });
                const tab08_tabheader_label2 = tab08_tabheader.append(block_label)[0];
                tab08_tabheader_label2.setAttributes({ ...tab08_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays IFRAME controls that you can add to a SECTION. By default, they use 5 rows for height control, but you can adjust this as needed.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab08_tabheader_label2' });
                const tab08_tabfooter = tab08.append(block_tabfooter)[0];
                const button_regarding_previous = tab08_tabfooter.append(block_button)[0];
                button_regarding_previous.setAttributes({ ...button_regarding_previous.getAttributes(), logicalname: 'button_regarding_previous', label: 'Previous [7] REGARDING', eventid: event_onclick_regarding_previous.getAttributes().uniqueid });
                const button_dropdown_next = tab08_tabfooter.append(block_button)[0];
                button_dropdown_next.setAttributes({ ...button_dropdown_next.getAttributes(), logicalname: 'button_dropdown_next', label: 'Next [9] DROPDOWN', eventid: event_onclick_dropdown_next.getAttributes().uniqueid });
            }
            const tab09 = tabs.append(block_tab)[0];
            {
                tab09.setAttributes({ ...tab09.getAttributes(), logicalname: 'pl_tab_dropdown' });
                const tab09_sections = tab09.findType("SectionsComponent")[0];
                const tab09_section = tab09_sections.findType("SectionComponent")[0];
                tab09_section.setAttributes({ ...tab09_section.getAttributes(), logicalname: 'pl_tab09_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const dropdown1 = tab09_section.append(block_dropdown)[0];
                dropdown1.setAttributes({ ...dropdown1.getAttributes(), logicalname: 'pl_dropdown1', label: 'Language', dropdowntype: 'Language', required: '1' });
                const dropdown2 = tab09_section.append(block_dropdown)[0];
                dropdown2.setAttributes({ ...dropdown2.getAttributes(), logicalname: 'pl_dropdown2', label: 'TimeZone', dropdowntype: 'TimeZone', required: '1' });
                const dropdown3 = tab09_section.append(block_dropdown)[0];
                dropdown3.setAttributes({ ...dropdown3.getAttributes(), logicalname: 'pl_dropdown3', label: 'Duration', dropdowntype: 'Duration', required: '1' });
                const hide = tab09_section.append(block_dropdown)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_dropdown_hide', label: 'HIDE', dropdowntype: 'Language', disabled: '1', required: '1', visible: `0` });

                const tab09_tabheader = tab09.append(block_tabheader, { at: 0 })[0];
                const tab09_tabheader_label1 = tab09_tabheader.append(block_label)[0];
                tab09_tabheader_label1.setAttributes({ ...tab09_tabheader_label1.getAttributes(), rows: '1', label: `DROPDOWN (9/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab09_tabheader_label1' });
                const tab09_tabheader_label2 = tab09_tabheader.append(block_label)[0];
                tab09_tabheader_label2.setAttributes({ ...tab09_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays DROPDOWN controls that you can add to a SECTION. DROPDOWN has three types: Language, Time Zone, and Duration that you can configure.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab09_tabheader_label2' });

                const tab09_tabfooter = tab09.append(block_tabfooter)[0];
                const button_iframe_previous = tab09_tabfooter.append(block_button)[0];
                button_iframe_previous.setAttributes({ ...button_iframe_previous.getAttributes(), logicalname: 'button_iframe_previous', label: 'Previous [8] IFRAME', eventid: event_onclick_iframe_previous.getAttributes().uniqueid });
                const button_optionset_next = tab09_tabfooter.append(block_button)[0];
                button_optionset_next.setAttributes({ ...button_optionset_next.getAttributes(), logicalname: 'button_optionset_next', label: 'Next [10] OPTIONSET', eventid: event_onclick_optionset_next.getAttributes().uniqueid });
            }
            const tab10 = tabs.append(block_tab)[0];
            {
                tab10.setAttributes({ ...tab10.getAttributes(), logicalname: 'pl_tab_optionset' });
                const tab10_sections = tab10.findType("SectionsComponent")[0];
                const tab10_section = tab10_sections.findType("SectionComponent")[0];
                tab10_section.setAttributes({ ...tab10_section.getAttributes(), logicalname: 'pl_tab10_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const optionset1 = tab10_section.append(block_optionset)[0];
                optionset1.setAttributes({ ...optionset1.getAttributes(), logicalname: 'pl_optionset1', optionsettype: 'OptionSet', label: 'OptionSet Dynamic', dynamic: '1', required: '1' });
                const optionset2 = tab10_section.append(block_optionset)[0];
                optionset2.setAttributes({ ...optionset2.getAttributes(), logicalname: 'pl_optionset2', optionsettype: 'OptionSet', label: 'OptionSet Local', required: '1', dynamic: `0`, logicaltype: '1', entitylogicalname01: 'account', optionsetname: 'account_accountcategorycode', default: '1' });
                const optionset3 = tab10_section.append(block_optionset)[0];
                optionset3.setAttributes({ ...optionset3.getAttributes(), logicalname: 'pl_optionset3', optionsettype: 'OptionSet', label: 'OptionSet Global', required: '1', dynamic: `0`, logicaltype: `0`, optionsetname: 'pl_globaloptionset', default: '100000001' });

                const optionset4 = tab10_section.append(block_optionset)[0];
                optionset4.setAttributes({ ...optionset4.getAttributes(), logicalname: 'pl_optionset4', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Dynamic', dynamic: '1', required: '1' });
                const optionset5 = tab10_section.append(block_optionset)[0];
                optionset5.setAttributes({ ...optionset5.getAttributes(), logicalname: 'pl_optionset5', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Local', required: '1', dynamic: `0`, logicaltype: '1', entitylogicalname01: 'account', optionsetname: 'account_accountcategorycode' });
                const optionset6 = tab10_section.append(block_optionset)[0];
                optionset6.setAttributes({ ...optionset6.getAttributes(), logicalname: 'pl_optionset6', optionsettype: 'MultiSelect OptionSet', label: 'MultiSelect OptionSet Global', required: '1', dynamic: `0`, logicaltype: `0`, optionsetname: 'pl_globaloptionset' });

                const hide = tab10_section.append(block_optionset)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_optionset_hide', optionsettype: 'OptionSet', label: 'HIDE', required: '1', dynamic: '1', disabled: '1', visible: `0` });

                const tab10_tabheader = tab10.append(block_tabheader, { at: 0 })[0];
                const tab10_tabheader_label1 = tab10_tabheader.append(block_label)[0];
                tab10_tabheader_label1.setAttributes({ ...tab10_tabheader_label1.getAttributes(), rows: '1', label: `OPTIONSET (10/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab10_tabheader_label1' });
                const tab10_tabheader_label2 = tab10_tabheader.append(block_label)[0];
                tab10_tabheader_label2.setAttributes({ ...tab10_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays OPTIONSET controls that you can add to a SECTION. OPTIONSET have two types: OptionSet, and MultiSelect OptionSet. Each type you can configure as dynamic values, local OptionSet value, or global OptionSet value.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab10_tabheader_label2' });
                const tab10_tabfooter = tab10.append(block_tabfooter)[0];
                const button_dropdown_previous = tab10_tabfooter.append(block_button)[0];
                button_dropdown_previous.setAttributes({ ...button_dropdown_previous.getAttributes(), logicalname: 'button_dropdown_previous', label: 'Previous [9] DROPDOWN', eventid: event_onclick_dropdown_previous.getAttributes().uniqueid });
                const button_twooptions_next = tab10_tabfooter.append(block_button)[0];
                button_twooptions_next.setAttributes({ ...button_twooptions_next.getAttributes(), logicalname: 'button_twooptions_next', label: 'Next [11] TWOOPTIONS', eventid: event_onclick_twooptions_next.getAttributes().uniqueid });
            }

            const tab11 = tabs.append(block_tab)[0];
            {
                tab11.setAttributes({ ...tab11.getAttributes(), logicalname: 'pl_tab_twooptions' });
                const tab11_sections = tab11.findType("SectionsComponent")[0];
                const tab11_section = tab11_sections.findType("SectionComponent")[0];
                tab11_section.setAttributes({ ...tab11_section.getAttributes(), logicalname: 'pl_tab11_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const twooptions1 = tab11_section.append(block_twooptions)[0];
                twooptions1.setAttributes({ ...twooptions1.getAttributes(), logicalname: 'pl_twooptions1', label: 'TwoOptions Dropdown', twooptionstype: 'Dropdown', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: `0` });
                const twooptions2 = tab11_section.append(block_twooptions)[0];
                twooptions2.setAttributes({ ...twooptions2.getAttributes(), logicalname: 'pl_twooptions2', label: 'TwoOptions Checkbox', twooptionstype: 'Checkbox', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: '1' });
                const twooptions3 = tab11_section.append(block_twooptions)[0];
                twooptions3.setAttributes({ ...twooptions3.getAttributes(), logicalname: 'pl_twooptions3', label: 'TwoOptions Toggle', twooptionstype: 'Toggle', entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', required: '1', default: '1' });

                const hide = tab11_section.append(block_twooptions)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_twooptions_hide', label: 'HIDE', twooptionstype: 'Checkbox', dynamic: `0`, entitylogicalname01: 'contact', optionsetname: 'contact_donotemail', disabled: '1', required: '1', visible: `0`, default: `0` });

                const tab11_tabheader = tab11.append(block_tabheader, { at: 0 })[0];
                const tab11_tabheader_label1 = tab11_tabheader.append(block_label)[0];
                tab11_tabheader_label1.setAttributes({ ...tab11_tabheader_label1.getAttributes(), rows: '1', label: `TWOOPTIONS (11/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab11_tabheader_label1' });
                const tab11_tabheader_label2 = tab11_tabheader.append(block_label)[0];
                tab11_tabheader_label2.setAttributes({ ...tab11_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays TWOOPTIONS controls that you can add to a SECTION. TWOOPTIONS have three types: Dropdown, Checkbox, and Toggle that you can configure.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab11_tabheader_label2' });

                const tab11_tabfooter = tab11.append(block_tabfooter)[0];
                const button_optionset_previous = tab11_tabfooter.append(block_button)[0];
                button_optionset_previous.setAttributes({ ...button_optionset_previous.getAttributes(), logicalname: 'button_optionset_previous', label: 'Previous [10] OPTIONSET', eventid: event_onclick_optionset_previous.getAttributes().uniqueid });
                const button_subgrid_next = tab11_tabfooter.append(block_button)[0];
                button_subgrid_next.setAttributes({ ...button_subgrid_next.getAttributes(), logicalname: 'button_subgrid_next', label: 'Next [12] SUBGRID', eventid: event_onclick_subgrid_next.getAttributes().uniqueid });
            }
            const tab12 = tabs.append(block_tab)[0];
            {
                tab12.setAttributes({ ...tab12.getAttributes(), logicalname: 'pl_tab_subgrid' });
                const tab12_sections = tab12.findType("SectionsComponent")[0];
                const tab12_section = tab12_sections.findType("SectionComponent")[0];
                tab12_section.setAttributes({ ...tab12_section.getAttributes(), logicalname: 'pl_tab12_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const subgrid1 = tab12_section.append(block_subgrid)[0];
                subgrid1.setAttributes({ ...subgrid1.getAttributes(), logicalname: 'pl_subgrid1', label: 'Accounts', entitylogicalname: 'account', viewids: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, visible: '1', contextual: '1', quickfind: '1', viewpicker: '1' });

                const hide = tab12_section.append(block_subgrid)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_subgrid_hide', label: 'HIDE', entitylogicalname: 'account', viewids: `${viewid_AccountLookupView},${viewid_ActiveAccounts}`, visible: `0` });

                const tab12_tabheader = tab12.append(block_tabheader, { at: 0 })[0];
                const tab12_tabheader_label1 = tab12_tabheader.append(block_label)[0];
                tab12_tabheader_label1.setAttributes({ ...tab12_tabheader_label1.getAttributes(), rows: '1', label: `SUBGRID (12/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab12_tabheader_label1' });
                const tab12_tabheader_label2 = tab12_tabheader.append(block_label)[0];
                tab12_tabheader_label2.setAttributes({ ...tab12_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays SUBGRID controls that you can add to a SECTION. You can configure properties to determine what you want to display.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab12_tabheader_label2' });
                const tab12_tabfooter = tab12.append(block_tabfooter)[0];
                const button_twooptions_previous = tab12_tabfooter.append(block_button)[0];
                button_twooptions_previous.setAttributes({ ...button_twooptions_previous.getAttributes(), logicalname: 'button_twooptions_previous', label: 'Previous [11] TWOOPTIONS', eventid: event_onclick_twooptions_previous.getAttributes().uniqueid });
                const button_chart_next = tab12_tabfooter.append(block_button)[0];
                button_chart_next.setAttributes({ ...button_chart_next.getAttributes(), logicalname: 'button_chart_next', label: 'Next [13] CHART', eventid: event_onclick_chart_next.getAttributes().uniqueid });
            }
            const tab13 = tabs.append(block_tab)[0];
            {
                tab13.setAttributes({ ...tab13.getAttributes(), logicalname: 'pl_tab_chart' });
                const tab13_sections = tab13.findType("SectionsComponent")[0];
                const tab13_section = tab13_sections.findType("SectionComponent")[0];
                tab13_section.setAttributes({ ...tab13_section.getAttributes(), logicalname: 'pl_tab13_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const chart1 = tab13_section.append(block_chart)[0];
                chart1.setAttributes({ ...chart1.getAttributes(), logicalname: 'pl_chart1', label: 'Chart', entitylogicalname: 'account', viewids: `${viewid_AllAccounts},${viewid_ActiveAccounts}`, visible: '1', visualizationid: `${visualizationid_NewAccountsByMonth}`, chartpicker: '1', viewpicker: '1' });

                const hide = tab13_section.append(block_chart)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_chart_hide', label: 'HIDE', entitylogicalname: 'account', viewids: `${viewid_AllAccounts},${viewid_ActiveAccounts}`, visible: `0`, visualizationid: `${visualizationid_NewAccountsByMonth}` });


                const tab13_tabheader = tab13.append(block_tabheader, { at: 0 })[0];
                const tab13_tabheader_label1 = tab13_tabheader.append(block_label)[0];
                tab13_tabheader_label1.setAttributes({ ...tab13_tabheader_label1.getAttributes(), rows: '1', label: `CHART (13/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab13_tabheader_label1' });
                const tab13_tabheader_label2 = tab13_tabheader.append(block_label)[0];
                tab13_tabheader_label2.setAttributes({ ...tab13_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays CHART controls that you can add to a SECTION. You can configure properties to determine what you want to display.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab13_tabheader_label2' });
                const tab13_tabfooter = tab13.append(block_tabfooter)[0];
                const button_subgrid_previous = tab13_tabfooter.append(block_button)[0];
                button_subgrid_previous.setAttributes({ ...button_subgrid_previous.getAttributes(), logicalname: 'button_subgrid_previous', label: 'Previous [12] SUBGRID', eventid: event_onclick_subgrid_previous.getAttributes().uniqueid });
                const button_rtb_next = tab13_tabfooter.append(block_button)[0];
                button_rtb_next.setAttributes({ ...button_rtb_next.getAttributes(), logicalname: 'button_rtb_next', label: 'Next [14] RICH TEXT BOX', eventid: event_onclick_rtb_next.getAttributes().uniqueid });
            }
            const tab14 = tabs.append(block_tab)[0];
            {
                tab14.setAttributes({ ...tab14.getAttributes(), logicalname: 'pl_tab_rich_text_box' });
                const tab15_sections = tab14.findType("SectionsComponent")[0];
                const tab15_section = tab15_sections.findType("SectionComponent")[0];
                tab15_section.setAttributes({ ...tab15_section.getAttributes(), logicalname: 'pl_tab14_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const rtb1 = tab15_section.append(block_rich_text_box)[0];
                rtb1.setAttributes({ ...rtb1.getAttributes(), logicalname: 'pl_rtb1', visible: '1', lib: 'pl_/json/RTEGlobalConfiguration.json', rows: 5 });
                const rtb2 = tab15_section.append(block_rich_text_box)[0];
                rtb2.setAttributes({ ...rtb2.getAttributes(), logicalname: 'pl_rtb2', visible: '1', rows: 3 });

                const hide = tab15_section.append(block_rich_text_box)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_rtb_hide', visible: `0` });

                const tab15_tabheader = tab14.append(block_tabheader, { at: 0 })[0];
                const tab15_tabheader_label1 = tab15_tabheader.append(block_label)[0];
                tab15_tabheader_label1.setAttributes({ ...tab15_tabheader_label1.getAttributes(), rows: '1', label: `RICH TEXT BOX (14/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab14_tabheader_label1' });
                const tab15_tabheader_label2 = tab15_tabheader.append(block_label)[0];
                tab15_tabheader_label2.setAttributes({ ...tab15_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays RICH TEXT BOX controls that you can add to a SECTION. You can configure the RTEGlobalConfiguration.json file to show/hide toolbars.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab14_tabheader_label2' });
                const tab15_tabfooter = tab14.append(block_tabfooter)[0];
                const button_chart_previous = tab15_tabfooter.append(block_button)[0];
                button_chart_previous.setAttributes({ ...button_chart_previous.getAttributes(), logicalname: 'button_chart_previous', label: 'Previous [13] CHART', eventid: event_onclick_chart_previous.getAttributes().uniqueid });
                const button_entity_optionset_next = tab15_tabfooter.append(block_button)[0];
                button_entity_optionset_next.setAttributes({ ...button_entity_optionset_next.getAttributes(), logicalname: 'button_entity_optionset_next', label: 'Next [15] ENTITY OPTIONSET', eventid: event_onclick_entity_optionset_next.getAttributes().uniqueid });
            }
            const tab15 = tabs.append(block_tab)[0];
            {
                tab15.setAttributes({ ...tab15.getAttributes(), logicalname: 'pl_tab_entity_optionset' });
                const tab15_sections = tab15.findType("SectionsComponent")[0];
                const tab15_section = tab15_sections.findType("SectionComponent")[0];
                tab15_section.setAttributes({ ...tab15_section.getAttributes(), logicalname: 'pl_tab15_section1', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const entity_optionset1 = tab15_section.append(block_entity_optionset)[0];
                entity_optionset1.setAttributes({ ...entity_optionset1.getAttributes(), logicalname: 'pl_entity_optionset1', label: 'Entity OptionSet', required: '1', para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname });

                const hide = tab15_section.append(block_entity_optionset)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_entity_optionset_hide', label: 'HIDE', disabled: '1', required: '1', visible: `0`, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname });

                const tab15_tabheader = tab15.append(block_tabheader, { at: 0 })[0];
                const tab15_tabheader_label1 = tab15_tabheader.append(block_label)[0];
                tab15_tabheader_label1.setAttributes({ ...tab15_tabheader_label1.getAttributes(), rows: '1', label: `ENTITY OPTIONSET (15/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab15_tabheader_label1' });
                const tab15_tabheader_label2 = tab15_tabheader.append(block_label)[0];
                tab15_tabheader_label2.setAttributes({ ...tab15_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays ENTITY OPTIONSET controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab15_tabheader_label2' });
                const tab15_tabheader_label3 = tab15_tabheader.append(block_label)[0];
                tab15_tabheader_label3.setAttributes({ ...tab15_tabheader_label3.getAttributes(), rows: '1', label: `Note: This control will populate all entities of the current environment to the OPTIONSET control.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab15_tabheader_label3' });
                const tab15_tabfooter = tab15.append(block_tabfooter)[0];
                const button_rtb_previous = tab15_tabfooter.append(block_button)[0];
                button_rtb_previous.setAttributes({ ...button_rtb_previous.getAttributes(), logicalname: 'button_rtb_previous', label: 'Previous [14] RICH TEXT BOX', eventid: event_onclick_rtb_previous.getAttributes().uniqueid });
                const button_advfind_next = tab15_tabfooter.append(block_button)[0];
                button_advfind_next.setAttributes({ ...button_advfind_next.getAttributes(), logicalname: 'button_advfind_next', label: 'Next [16] ADVANCED FIND', eventid: event_onclick_advfind_next.getAttributes().uniqueid });
            }
            const tab16 = tabs.append(block_tab)[0];
            {
                tab16.setAttributes({ ...tab16.getAttributes(), logicalname: 'pl_tab_advfind' });
                const tab16_sections = tab16.findType("SectionsComponent")[0];
                const tab16_section = tab16_sections.findType("SectionComponent")[0];
                tab16_section.setAttributes({ ...tab16_section.getAttributes(), logicalname: 'pl_tab16_section', label: '', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const advfind1 = tab16_section.append(block_advfind)[0];
                advfind1.setAttributes({ ...advfind1.getAttributes(), logicalname: 'pl_advfind1', visible: '1', para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname, para_validationerrormessage: para_validationerrormessage.getAttributes().logicalname, para_isvalid: para_isvalid.getAttributes().logicalname });

                const hide = tab16_section.append(block_advfind)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_advfind_hide', visible: `0`, para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname, para_validationerrormessage: para_validationerrormessage.getAttributes().logicalname, para_isvalid: para_isvalid.getAttributes().logicalname });

                const tab16_tabheader = tab16.append(block_tabheader, { at: 0 })[0];
                const tab16_tabheader_label1 = tab16_tabheader.append(block_label)[0];
                tab16_tabheader_label1.setAttributes({ ...tab16_tabheader_label1.getAttributes(), rows: '1', label: `ADVANCED FIND (16/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab16_tabheader_label1' });
                const tab16_tabheader_label2 = tab16_tabheader.append(block_label)[0];
                tab16_tabheader_label2.setAttributes({ ...tab16_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays ADVANCED FIND controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab16_tabheader_label2' });
                const tab16_tabfooter = tab16.append(block_tabfooter)[0];
                const button_entity_optionset_previous = tab16_tabfooter.append(block_button)[0];
                button_entity_optionset_previous.setAttributes({ ...button_entity_optionset_previous.getAttributes(), logicalname: 'button_entity_optionset_previous', label: 'Previous [15] ENTITY OPTIONSET', eventid: event_onclick_entity_optionset_previous.getAttributes().uniqueid });
                const button_advfind_result_next = tab16_tabfooter.append(block_button)[0];
                button_advfind_result_next.setAttributes({ ...button_advfind_result_next.getAttributes(), logicalname: 'button_advfind_result_next', label: 'Next [17] ADVANCED FIND RESULT', eventid: event_onclick_advfind_result_next.getAttributes().uniqueid });
            }
            const tab17 = tabs.append(block_tab)[0];
            {
                tab17.setAttributes({ ...tab17.getAttributes(), logicalname: 'pl_tab_advfind_result' });
                const tab17_sections = tab17.findType("SectionsComponent")[0];
                const tab17_section = tab17_sections.findType("SectionComponent")[0];
                tab17_section.setAttributes({ ...tab17_section.getAttributes(), logicalname: 'pl_tab17_section', label: 'Section ADVANCED FIND RESULT', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const advfind_result1 = tab17_section.append(block_advfind_result)[0];
                advfind_result1.setAttributes({ ...advfind_result1.getAttributes(), logicalname: 'pl_advfind_result1', visible: '1', rows: 10, para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname, para_layout_xml: para_layout_xml.getAttributes().logicalname, para_selected_records: para_selected_records.getAttributes().logicalname });
                const hide = tab17_section.append(block_advfind_result)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_advfind_result_hide', visible: `0`, para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname, para_layout_xml: para_layout_xml.getAttributes().logicalname, para_selected_records: para_selected_records.getAttributes().logicalname });

                const tab17_tabheader = tab17.append(block_tabheader, { at: 0 })[0];
                const tab17_tabheader_label1 = tab17_tabheader.append(block_label)[0];
                tab17_tabheader_label1.setAttributes({ ...tab17_tabheader_label1.getAttributes(), rows: '1', label: `ADVANCED FIND RESULT (17/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab17_tabheader_label1' });
                const tab17_tabheader_label2 = tab17_tabheader.append(block_label)[0];
                tab17_tabheader_label2.setAttributes({ ...tab17_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays ADVANCED FIND RESULT controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab17_tabheader_label2' });
                const tab17_tabfooter = tab17.append(block_tabfooter)[0];
                const button_advfind_previous = tab17_tabfooter.append(block_button)[0];
                button_advfind_previous.setAttributes({ ...button_advfind_previous.getAttributes(), logicalname: 'button_advfind_previous', label: 'Previous [16] ADVANCED FIND', eventid: event_onclick_advfind_previous.getAttributes().uniqueid });
                const button_upload_next = tab17_tabfooter.append(block_button)[0];
                button_upload_next.setAttributes({ ...button_upload_next.getAttributes(), logicalname: 'button_upload_next', label: 'Next [18] UPLOAD', eventid: event_onclick_upload_next.getAttributes().uniqueid });
            }
            const tab18 = tabs.append(block_tab)[0];
            {
                tab18.setAttributes({ ...tab18.getAttributes(), logicalname: 'pl_tab_upload' });
                const tab18_sections = tab18.findType("SectionsComponent")[0];
                const tab18_section = tab18_sections.findType("SectionComponent")[0];
                tab18_section.setAttributes({ ...tab18_section.getAttributes(), logicalname: 'pl_tab18_section', label: 'Section UPLOAD', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const upload1 = tab18_section.append(block_upload)[0];
                upload1.setAttributes({ ...upload1.getAttributes(), logicalname: 'pl_upload1', label: 'Upload File', visible: '1', rows: 10, para_attachment_file_name: para_attachment_file_name.getAttributes().logicalname, para_uploaded_file_size: para_uploaded_file_size.getAttributes().logicalname });
                const hide = tab18_section.append(block_upload)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_upload_hide', label: 'HIDE', visible: `0`, para_attachment_file_name: para_attachment_file_name.getAttributes().logicalname, para_uploaded_file_size: para_uploaded_file_size.getAttributes().logicalname });

                const tab18_tabheader = tab18.append(block_tabheader, { at: 0 })[0];
                const tab18_tabheader_label1 = tab18_tabheader.append(block_label)[0];
                tab18_tabheader_label1.setAttributes({ ...tab18_tabheader_label1.getAttributes(), rows: '1', label: `UPLOAD (18/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab18_tabheader_label1' });
                const tab18_tabheader_label2 = tab18_tabheader.append(block_label)[0];
                tab18_tabheader_label2.setAttributes({ ...tab18_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays UPLOAD controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab18_tabheader_label2' });
                const tab18_tabfooter = tab18.append(block_tabfooter)[0];
                const button_advfind_result_previous = tab18_tabfooter.append(block_button)[0];
                button_advfind_result_previous.setAttributes({ ...button_advfind_result_previous.getAttributes(), logicalname: 'button_advfind_result_previous', label: 'Previous [17] ADVANCED FIND RESULT', eventid: event_onclick_advfind_result_previous.getAttributes().uniqueid });
                const button_advfind_and_result_next = tab18_tabfooter.append(block_button)[0];
                button_advfind_and_result_next.setAttributes({ ...button_advfind_and_result_next.getAttributes(), logicalname: 'button_advfind_and_result_next', label: 'Next [19] ADVANCED FIND AND RESULT', eventid: event_onclick_advfind_and_result_next.getAttributes().uniqueid });
            }
            const tab19 = tabs.append(block_tab)[0];
            {
                tab19.setAttributes({ ...tab19.getAttributes(), logicalname: 'pl_tab_advfind_and_result' });
                const tab19_sections = tab19.findType("SectionsComponent")[0];
                const tab19_section = tab19_sections.findType("SectionComponent")[0];
                tab19_section.setAttributes({ ...tab19_section.getAttributes(), logicalname: 'pl_tab19_section', label: 'Section ADVANCED FIND AND RESULT', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const advfind_and_result1 = tab19_section.append(block_advfind_and_result)[0];
                advfind_and_result1.setAttributes({ ...advfind_and_result1.getAttributes(), logicalname: 'pl_advfind_and_result1', label: 'ADVANCED FIND AND RESULT', visible: '1', para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname });
                const hide = tab19_section.append(block_advfind_and_result)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_advfind_and_result_hide', label: 'HIDE', visible: `0`, para_fetchxml: para_fetchxml.getAttributes().logicalname, para_entitylogicalname: para_entitylogicalname.getAttributes().logicalname });

                const tab19_tabheader = tab19.append(block_tabheader, { at: 0 })[0];
                const tab19_tabheader_label1 = tab19_tabheader.append(block_label)[0];
                tab19_tabheader_label1.setAttributes({ ...tab19_tabheader_label1.getAttributes(), rows: '1', label: `ADVANCED FIND AND RESULT (19/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab19_tabheader_label1' });
                const tab19_tabheader_label2 = tab19_tabheader.append(block_label)[0];
                tab19_tabheader_label2.setAttributes({ ...tab19_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays ADVANCED FIND AND RESULT controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab19_tabheader_label2' });
                const tab19_tabfooter = tab19.append(block_tabfooter)[0];
                const button_upload_previous = tab19_tabfooter.append(block_button)[0];
                button_upload_previous.setAttributes({ ...button_upload_previous.getAttributes(), logicalname: 'button_upload_previous', label: 'Previous [18] UPLOAD', eventid: event_onclick_upload_previous.getAttributes().uniqueid });
                const button_multiselect_lookup_next = tab19_tabfooter.append(block_button)[0];
                button_multiselect_lookup_next.setAttributes({ ...button_multiselect_lookup_next.getAttributes(), logicalname: 'button_multiselect_lookup_next', label: 'Next [20] MULTISELECT LOOKUP', eventid: event_onclick_multiselect_lookup_next.getAttributes().uniqueid });
            }
            const tab20 = tabs.append(block_tab)[0];
            {
                tab20.setAttributes({ ...tab20.getAttributes(), logicalname: 'pl_tab_multiselect_lookup' });
                const tab20_sections = tab20.findType("SectionsComponent")[0];
                const tab20_section = tab20_sections.findType("SectionComponent")[0];
                tab20_section.setAttributes({ ...tab20_section.getAttributes(), logicalname: 'pl_tab20_section', label: 'Section MULTISELECT LOOKUP', labelwidth: 200, alignment: 'Left', position: 'Left' });

                const multiselect_lookup1 = tab20_section.append(block_multiselect_lookup)[0];
                multiselect_lookup1.setAttributes({ ...multiselect_lookup1.getAttributes(), logicalname: 'pl_multiselect_lookup1', label: 'MULTISELECT LOOKUP', visible: '1', para_targetentities: para_targetentities.getAttributes().logicalname, para_selectedentities: para_selectedentities.getAttributes().logicalname, para_disablemru: para_disablemru.getAttributes().logicalname, para_isdisabled: para_isdisabled.getAttributes().logicalname });
                const hide = tab20_section.append(block_multiselect_lookup)[0];
                hide.setAttributes({ ...hide.getAttributes(), logicalname: 'pl_multiselect_lookup_hide', label: 'HIDE', visible: '0', para_targetentities: para_targetentities.getAttributes().logicalname, para_selectedentities: para_selectedentities.getAttributes().logicalname, para_disablemru: para_disablemru.getAttributes().logicalname, para_isdisabled: para_isdisabled.getAttributes().logicalname });

                const tab20_tabheader = tab20.append(block_tabheader, { at: 0 })[0];
                const tab20_tabheader_label1 = tab20_tabheader.append(block_label)[0];
                tab20_tabheader_label1.setAttributes({ ...tab20_tabheader_label1.getAttributes(), rows: '1', label: `MULTISELECT LOOKUP (20/${totalTabs})`, visible: '1', disabled: `0`, istitle: '1', logicalname: 'tab20_tabheader_label1' });
                const tab20_tabheader_label2 = tab20_tabheader.append(block_label)[0];
                tab20_tabheader_label2.setAttributes({ ...tab20_tabheader_label2.getAttributes(), rows: '1', label: `This tab displays MULTISELECT LOOKUP controls that you can add to a SECTION.`, visible: '1', disabled: `0`, istitle: '0', logicalname: 'tab20_tabheader_label2' });
                const tab20_tabfooter = tab20.append(block_tabfooter)[0];
                const button_advfind_and_result_previous = tab20_tabfooter.append(block_button)[0];
                button_advfind_and_result_previous.setAttributes({ ...button_advfind_and_result_previous.getAttributes(), logicalname: 'button_advfind_and_result_previous', label: 'Previous [19] ADVANCED FIND AND RESULT', eventid: event_onclick_advfind_and_result_previous.getAttributes().uniqueid });
                //const button_multiselect_lookup_next = tab14_tabfooter.append(block_button)[0];
                //button_multiselect_lookup_next.setAttributes({ ...button_multiselect_lookup_next.getAttributes(), logicalname: 'button_multiselect_lookup_next', label: 'Next [20] MULTISELECT LOOKUP', eventid: event_onclick_multiselect_lookup_next.getAttributes().uniqueid });
            }
        }
        return {
            async run(editor, sender) {
                setTimeout(() => { editor.stopCommand('command_demo'); }, 1);
                const result = await Crm.ShowConfirm("Please confirm whether you want to clear the editor and create all the controls that can be generated using the Dataverse Dialog Builder.\n\nOnce you've added the controls to the editor, click the 'Save & Publish' button and then the 'Preview' button to review all the controls created by the Dataverse Dialog Builder.");
                if (result?.confirmed || result?.offline) {
                    editor.runCommand('core:canvas-clear');
                    await createDemoDialog();
                }
            },
            stop(editor, sender) {
                editor.Panels.getButton('options_left', 'button_demo')?.set('active', false);
            }
        }
    }
    editor.Commands.add('command_demo', commandDemo(editor));
}
