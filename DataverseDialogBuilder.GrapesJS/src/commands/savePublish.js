import Helper from '../helper';
import * as Crm from '../crm';

function extractApiVersion(versionStr) {
    const match = String(versionStr ?? '').match(/^(\d+\.\d+)/);
    return match ? match[1] : '9.2';
}

function parseErrorMessage(responseText, fallback) {
    try {
        return JSON.parse(responseText)?.error?.message || fallback;
    } catch {
        return fallback;
    }
}

export default function registerSavePublishCommand(editor) {
    editor.Commands.add('command_save_publish', {
        async run(ed) {
            setTimeout(() => { ed.stopCommand('command_save_publish'); }, 1);
            const metadataComp = ed.getComponents().find((c) => c.attributes.type === 'MetadataComponent');
            if (!metadataComp) {
                Crm.ShowAlert('Metadata component not found.');
                return;
            }

            let globalContext;
            try {
                globalContext = Crm.getXrm().Utility.getGlobalContext();
            } catch {
                Crm.ShowAlert('Not found Xrm in the current context.');
                return;
            }

            Crm.ShowProcessing('Saving ...');
            const metadata = metadataComp.getAttributes();
            const input = {
                logical_name: metadata.logicalname,
                description: metadata.description,
                full_description: metadata.fulldescription,
                version: metadata.version,
                // Backend DataverseDialogBuilder.CustomAction/Classes.cs expects `from_xml`
                from_xml: Helper.GetFormXml(ed),
                create_only: Helper.isTrue(metadata.createonly),
            };
            const parameters = {
                f: 'UpsertDialog',
                input: JSON.stringify(input),
            };

            const version = extractApiVersion(globalContext.getVersion());
            const clientUrl = globalContext.getClientUrl();
            const req = new XMLHttpRequest();
            req.open('POST', `${clientUrl}/api/data/v${version}/pl_DataverseDialogBuilder`, true);
            req.setRequestHeader('OData-MaxVersion', '4.0');
            req.setRequestHeader('OData-Version', '4.0');
            req.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
            req.setRequestHeader('Accept', 'application/json');
            req.onerror = () => {
                Crm.HideProcessing();
                Crm.ShowAlert('Network error while saving dialog.');
            };
            req.onreadystatechange = function () {
                if (this.readyState !== 4) return;
                req.onreadystatechange = null;
                if (this.status === 200 || this.status === 204) {
                    if (!this.responseText) {
                        Crm.HideProcessing();
                        return;
                    }
                    try {
                        const parsed = JSON.parse(this.responseText);
                        const output = JSON.parse(parsed.output);
                        const formId = Helper.escapeXml(Helper.toString(output.form_id));
                        if (Helper.isTrue(metadata.createonly)) {
                            metadataComp.addAttributes?.({ createonly: '' });
                        }
                        Crm.ShowProcessing('Publishing ...');
                        const parameters2 = {
                            ParameterXml: `<importexportxml><dialogs><dialog>${formId}</dialog></dialogs></importexportxml>`,
                        };
                        const req2 = new XMLHttpRequest();
                        req2.open('POST', `${clientUrl}/api/data/v${version}/PublishXml`, true);
                        req2.setRequestHeader('OData-MaxVersion', '4.0');
                        req2.setRequestHeader('OData-Version', '4.0');
                        req2.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
                        req2.setRequestHeader('Accept', 'application/json');
                        req2.onerror = () => {
                            Crm.HideProcessing();
                            Crm.ShowAlert('Network error while publishing dialog.');
                        };
                        req2.onreadystatechange = function () {
                            if (this.readyState !== 4) return;
                            req2.onreadystatechange = null;
                            Crm.HideProcessing();
                            if (this.status < 200 || this.status >= 300) {
                                Crm.ShowAlert(parseErrorMessage(this.responseText, 'Failed to publish dialog.'));
                            }
                        };
                        req2.send(JSON.stringify(parameters2));
                    } catch (err) {
                        Crm.HideProcessing();
                        Crm.ShowAlert(err?.message || 'Failed to parse save response.');
                    }
                } else {
                    Crm.HideProcessing();
                    Crm.ShowAlert(parseErrorMessage(this.responseText, `Save failed with status ${this.status}.`));
                }
            };
            req.send(JSON.stringify(parameters));
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_save_publish')?.set('active', false);
        },
    });
}

export { extractApiVersion, parseErrorMessage };
