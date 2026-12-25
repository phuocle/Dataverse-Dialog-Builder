import * as Const from '../const';
import * as Crm from '../crm';

export default function registerMiscCommands(editor) {
    const commands = editor.Commands;

    const aboutContent = `
<div>
    <ul>
        <li><strong>PhuocLe</strong> has <a href="https://www.youracclaim.com/badges/a61f667f-0f9d-44be-b13d-00e952fa1480" target="_blank" rel="noopener noreferrer">Microsoft Dynamics 365 MCSE</a>, he works at <a href="http://apac.hitachi-solutions.com/" target="_blank" rel="noopener noreferrer">Hitachi Solutions Asia Pacific</a> and lives in Vietnam.</li>
        <li>More than 15 years maintaining and developing Dynamics 365 (focusing on CRM related modules), from version 4 up to now.</li>
        <li>Experienced working with Dynamics 365: develop, code and debug from server side (Plugins, Custom Workflows, Custom Actions) to client side (JavaScript, TypeScript), and integrate with other systems using SOAP and/or Web API.</li>
        <li>Experienced working with Dynamics 365 Portals, Field Service, Project Service Automation, Unified Service Desk.</li>
        <li>For ERP related, experienced with integration between Dynamics CRM with Dynamics AX 2012, Dynamics 365 Operations, focusing on data integration of accounts, invoice, sales order.</li>
        <li>Familiar and experienced with various business domains such as food and beverage, information technology, plastic and eCommerce.</li>
        <li>Released a commercial CRM add-on to AppSource: <a target="_blank" rel="noopener noreferrer" href="https://appsource.microsoft.com/en-us/product/dynamics-365/phuocle.d365-icons-and-tooltips">Icons and Tooltips with D365</a> - Allow you customize Icons and Tooltips without help from your developer.</li>
        <li>Released <a target="_blank" rel="noopener noreferrer" href="https://github.com/phuocle/Dynamics-Crm-DevKit">DynamicsCrm.DevKit</a> - a Visual Studio extension that helps CRM developers develop easily.</li>
        <li>Released <a target="_blank" rel="noopener noreferrer" href="https://github.com/phuocle/View-FetchXML">View-FetchXML</a> - a small tool that helps CRM developers copy/paste FetchXml code easily.</li>
        <li>Released <a target="_blank" rel="noopener noreferrer" href="https://github.com/phuocle/Dataverse-Dialog-Builder">Dataverse Dialog Builder</a> - A WYSIWYG tool to create CRM form dialogs quickly.</li>
    </ul>
</div>`;

    commands.add('command_about', {
        run(ed) {
            const modal = ed.Modal;
            modal.setTitle('About');
            modal.setContent(aboutContent);
            modal.open().getModel().once('change:open', () => {
                ed.stopCommand('command_about');
            });
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_about')?.set('active', false);
        },
    });

    commands.add('command_github', {
        run(ed) {
            ed.Panels.getButton('options', 'button_github')?.set('active', false);
            window.open('https://github.com/phuocle/Dataverse-Dialog-Builder', '_blank', 'noopener,noreferrer');
            setTimeout(() => { ed.stopCommand('command_github'); }, 1);
        },
        stop(ed) {
            ed.Panels.getButton('options', 'button_github')?.set('active', false);
        },
    });

    commands.add('command_new', {
        async run(ed) {
            setTimeout(() => { ed.stopCommand('command_new'); }, 1);
            const result = await Crm.ShowConfirm('Are you sure to clear the canvas?');
            if (result?.confirmed || result?.offline) {
                ed.runCommand('core:canvas-clear');
                ed.addComponents(Const.NewDDB);
            }
        },
        stop(ed) {
            ed.Panels.getButton('options_left', 'button_new')?.set('active', false);
        },
    });

    const reRenderAll = (ed) => {
        ed.getComponents().forEach((c) => {
            c.view?.render();
        });
    };

    commands.add('command_logicalname', {
        run(ed) {
            reRenderAll(ed);
        },
        stop(ed) {
            reRenderAll(ed);
        },
    });
}
