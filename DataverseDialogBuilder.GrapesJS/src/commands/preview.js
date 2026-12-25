import * as Crm from '../crm';

export default function registerPreviewCommand(editor) {
    editor.Commands.add('command_preview', {
        async run(ed) {
            setTimeout(() => { ed.stopCommand('command_preview'); }, 1);
            try {
                await Crm.getXrm().Navigation.openDialog('pl_dataversedialogbuilder_preview', { position: 1, width: 150, height: 240 }, {});
                const raw = sessionStorage.getItem('pl_dataversedialogbuilder_preview');
                if (!raw) return;
                const session = JSON.parse(raw);
                if (session?.button_click === 'ok') {
                    const metadataComp = ed.getComponents().find((c) => c.attributes.type === 'MetadataComponent');
                    if (!metadataComp) return;
                    const metadata = metadataComp.getAttributes();
                    let parameters = {};
                    const options = { position: 1, width: session.width, height: session.height };
                    if (metadata.logicalname === 'pl_dataversedialogbuilder_demo') {
                        parameters = {
                            pl_para_entitylogicalname: 'account',
                            pl_para_fetchxml: '<fetch version="1.0" output-format="xml-platform" mapping="logical" distinct="true"><entity name="account"><attribute name="name" /><attribute name="telephone1" /><attribute name="accountid" /><attribute name="primarycontactid"/><order attribute="name" descending="false" /></entity></fetch>',
                            pl_para_validationerrormessage: '',
                            pl_para_isvalid: true,
                            pl_para_layout_xml: '<grid name="resultset" object="1" jump="name" select="1" icon="1" preview="1"><row name="result" id="accountid"><cell name="name" width="300" /><cell name="primarycontactid" width="125" /><cell name="telephone1" width="125" /></row></grid>',
                            pl_para_selected_records: '',
                            pl_para_entity_type: '',
                        };
                    }
                    Crm.getXrm().Navigation.openDialog(metadata.logicalname, options, parameters);
                }
            } catch {
                // Ignore when Xrm is unavailable or dialog is dismissed
            }
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_preview')?.set('active', false);
        },
    });
}
